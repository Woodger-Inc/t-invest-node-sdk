/**
 * Модуль управляет lifecycle одной stream-сессии.
 *
 * Здесь допустимы выбор stream method, session-owned AbortController,
 * ограничения по времени/числу событий и гарантированное закрытие SDK.
 *
 * Здесь не должно быть чтения config, CLI option schema или JSONL mapping.
 */

import type { TInvestCallOptions } from '../../../application/dto/t-invest-services';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type {
  MarketDataRequest,
  MarketDataResponse,
  MarketDataServerSideStreamRequest
} from '../../../generated/marketdata';
import type {
  PortfolioStreamRequest,
  PortfolioStreamResponse,
  PositionsStreamRequest,
  PositionsStreamResponse
} from '../../../generated/operations';
import type { TradesStreamRequest, TradesStreamResponse } from '../../../generated/orders';
import type { StreamRunConfig, StreamRunRuntime, StreamRunStreamName } from './config';
import {
  createMarketDataServerSideStreamRequest,
  createMarketDataStreamRequests,
  createPortfolioStreamRequest,
  createPositionsStreamRequest,
  createTradesStreamRequest
} from './request.mapper';
import { formatStreamRunResponse, type StreamRunResponse } from './reporter';

/**
 * Контракт SDK для потоковой сессии, включающий используемые потоки и закрытие
 * соединения.
 */
export type StreamRunSdk = {
  marketdataStream: {
    marketDataStream(
      request: AsyncIterable<MarketDataRequest>,
      options?: TInvestCallOptions
    ): AsyncIterable<MarketDataResponse>;
    marketDataServerSideStream(
      request: MarketDataServerSideStreamRequest,
      options?: TInvestCallOptions
    ): AsyncIterable<MarketDataResponse>;
  };
  operationsStream: {
    portfolioStream(
      request: PortfolioStreamRequest,
      options?: TInvestCallOptions
    ): AsyncIterable<PortfolioStreamResponse>;
    positionsStream(
      request: PositionsStreamRequest,
      options?: TInvestCallOptions
    ): AsyncIterable<PositionsStreamResponse>;
  };
  ordersStream: {
    tradesStream(
      request: TradesStreamRequest,
      options?: TInvestCallOptions
    ): AsyncIterable<TradesStreamResponse>;
  };
  close(): void;
};

/**
 * Создаёт SDK, который принадлежит потоковой сессии и закрывается при её
 * завершении.
 */
export type StreamRunSdkFactory = (options: TInvestOptions) => StreamRunSdk;

/** Календарное время для метки receivedAt у события потока. */
export type StreamRunClock = () => Date;

/** Монотонное время в миллисекундах для отсчёта длительности сессии и простоя. */
export type StreamRunElapsedClock = () => number;

/**
 * Фабрика SDK и часы, передаваемые потоковой сессии для управления ресурсами и
 * временем.
 */
export interface StreamRunSessionDependencies {
  readonly createSdk: StreamRunSdkFactory;
  readonly now: StreamRunClock;
  readonly elapsedNow: StreamRunElapsedClock;
}

// Node.js принимает задержки setTimeout не больше 2^31 - 1 миллисекунд.
const maxTimerDelayMs = 2_147_483_647;
const streamReadTimedOut = Symbol('streamReadTimedOut');

/** Создаёт SDK при начале чтения и закрывает его при завершении потока. */
export async function* runStreamRunSession(
  config: StreamRunConfig,
  runtime: StreamRunRuntime,
  sdkOptions: TInvestOptions,
  dependencies: StreamRunSessionDependencies
): AsyncIterable<string> {
  const sdk = dependencies.createSdk(sdkOptions);
  const controller = new AbortController();

  try {
    const responses = createStreamResponses(
      config,
      sdk,
      controller.signal
    );

    yield* formatStreamRunResponses(
      config.stream,
      responses,
      runtime,
      dependencies.now,
      dependencies.elapsedNow,
      () => {
        controller.abort();
      }
    );
  }
  finally {
    controller.abort();
    sdk.close();
  }
}

/** Выбирает метод по типу потока и связывает вызов с сигналом отмены текущей сессии. */
function createStreamResponses(
  config: StreamRunConfig,
  sdk: StreamRunSdk,
  signal: AbortSignal
): AsyncIterable<StreamRunResponse> {
  const callOptions: TInvestCallOptions = {
    signal
  };

  switch (config.stream) {
    case 'marketdata.marketDataStream':
      return sdk.marketdataStream.marketDataStream(
        createInitialMarketDataRequestStream(
          createMarketDataStreamRequests(config)
        ),
        callOptions
      );

    case 'marketdata.marketDataServerSideStream':
      return sdk.marketdataStream.marketDataServerSideStream(
        createMarketDataServerSideStreamRequest(config),
        callOptions
      );

    case 'operations.portfolioStream':
      return sdk.operationsStream.portfolioStream(
        createPortfolioStreamRequest(config),
        callOptions
      );

    case 'operations.positionsStream':
      return sdk.operationsStream.positionsStream(
        createPositionsStreamRequest(config),
        callOptions
      );

    case 'orders.tradesStream':
      return sdk.ordersStream.tradesStream(
        createTradesStreamRequest(config),
        callOptions
      );
  }
}

/** Передаёт начальные сообщения в порядке конфигурации и завершает входную часть потока. */
async function* createInitialMarketDataRequestStream(
  requests: readonly MarketDataRequest[]
): AsyncIterable<MarketDataRequest> {
  for (const request of requests) {
    yield request;
  }
}

/**
 * Сбрасывает таймер простоя при любом ответе, но учитывает в maxEvents только выведенные
 * события.
 */
async function* formatStreamRunResponses(
  stream: StreamRunStreamName,
  responses: AsyncIterable<StreamRunResponse>,
  runtime: StreamRunRuntime,
  now: StreamRunClock,
  elapsedNow: StreamRunElapsedClock,
  cancelStream: () => void
): AsyncIterable<string> {
  const iterator = responses[Symbol.asyncIterator]();
  const startedAt = elapsedNow();
  let lastResponseAt = startedAt;
  let sequence = 1;
  let emittedEvents = 0;
  let pendingRead: Promise<IteratorResult<StreamRunResponse>> | undefined;

  try {
    while (true) {
      const timeoutMs = resolveNextTimeoutMs(
        startedAt,
        lastResponseAt,
        runtime,
        elapsedNow
      );

      if (timeoutMs !== undefined && timeoutMs <= 0) {
        break;
      }

      pendingRead = iterator.next();

      const result = await readNextWithTimeout(
        pendingRead,
        timeoutMs,
        elapsedNow
      );

      if (result === streamReadTimedOut) {
        cancelStream();
        await settleCancelledRead(pendingRead);
        pendingRead = undefined;

        break;
      }

      pendingRead = undefined;

      if (result.done) {
        break;
      }

      lastResponseAt = elapsedNow();

      const line = formatStreamRunResponse(result.value, {
        stream,
        sequence,
        receivedAt: now().toISOString(),
        includePings: runtime.includePings,
        includeSubscriptionEvents: runtime.includeSubscriptionEvents,
        raw: runtime.raw
      });

      if (line === undefined) {
        continue;
      }

      yield line;

      sequence += 1;
      emittedEvents += 1;

      if (
        runtime.maxEvents !== undefined && emittedEvents >= runtime.maxEvents
      ) {
        break;
      }
    }
  }
  finally {
    if (pendingRead !== undefined) {
      cancelStream();
      await settleCancelledRead(pendingRead);
    }

    await closeStreamIterator(iterator, cancelStream);
  }
}

// Даём итератору завершить чтение до отмены RPC, в том числе при достижении maxEvents.
async function closeStreamIterator(
  iterator: AsyncIterator<StreamRunResponse>,
  cancelStream: () => void
): Promise<void> {
  try {
    await iterator.return?.();
  }
  finally {
    cancelStream();
  }
}

/** Выбирает ближайший срок из ограничений длительности сессии и простоя с последнего ответа. */
function resolveNextTimeoutMs(
  startedAt: number,
  lastResponseAt: number,
  runtime: StreamRunRuntime,
  elapsedNow: StreamRunElapsedClock
): number | undefined {
  const now = elapsedNow();
  const remainingTimeouts = [
    runtime.durationMs === undefined
      ? undefined
      : runtime.durationMs - (now - startedAt),
    runtime.idleTimeoutMs === undefined
      ? undefined
      : runtime.idleTimeoutMs - (now - lastResponseAt)
  ].filter((value): value is number => value !== undefined);

  if (remainingTimeouts.length === 0) {
    return undefined;
  }

  return Math.min(...remainingTimeouts);
}

/**
 * Ограничивает ожидание одного чтения. При таймауте отмену самого RPC выполняет владелец сессии.
 */
async function readNextWithTimeout<T>(
  next: Promise<IteratorResult<T>>,
  timeoutMs: number | undefined,
  elapsedNow: StreamRunElapsedClock
): Promise<IteratorResult<T> | typeof streamReadTimedOut> {
  if (timeoutMs === undefined) {
    return next;
  }

  const deadline = elapsedNow() + timeoutMs;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<typeof streamReadTimedOut>((resolve) => {
    /** Делит длинное ожидание на интервалы, которые поддерживает таймер Node.js. */
    const schedule = () => {
      const remaining = deadline - elapsedNow();

      if (remaining <= 0) {
        resolve(streamReadTimedOut);

        return;
      }

      timeout = setTimeout(schedule, Math.min(remaining, maxTimerDelayMs));
    };

    schedule();
  });

  try {
    return await Promise.race([next, timedOut]);
  }
  finally {
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }
  }
}

/** Дожидается завершения отменённого чтения, сохраняя первоначальную причину остановки. */
async function settleCancelledRead<T>(read: Promise<IteratorResult<T>>): Promise<void> {
  try {
    await read;
  }
  catch {
    // Основной результат чтения уже определён до cleanup; ошибка после отмены
    // сессии не должна подменять timeout или ранее полученную provider error.
  }
}
