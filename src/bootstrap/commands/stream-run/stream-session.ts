/**
 * Сессия открывает поток SDK, отслеживает тайм-ауты и ограничивает число
 * выведенных событий. Подключением управляет контекст CLI.
 */

import type { TInvestCallOptions } from '../../../application/dto/t-invest-services';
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
import type { StreamRunConfig } from './config';
import type { StreamRuntime } from './runtime-options';
import {
  createMarketDataServerSideStreamRequest,
  createMarketDataStreamRequests,
  createPortfolioStreamRequest,
  createPositionsStreamRequest,
  createTradesStreamRequest
} from './request.mapper';
import { formatStreamRunResponse, type StreamRunResponse } from './reporter';

/** Методы подписки, которые потоковая сессия вызывает через SDK. */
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
};

/** Календарное время для метки receivedAt у события потока. */
export type StreamRunClock = () => Date;

/** Монотонное время в миллисекундах для отсчёта длительности сессии и простоя. */
export type StreamRunElapsedClock = () => number;

/** Источники времени для меток событий и проверки тайм-аутов. */
export interface StreamRunSessionDependencies {
  readonly now: StreamRunClock;
  readonly elapsedNow: StreamRunElapsedClock;
}

// Node.js принимает задержки setTimeout не больше 2^31 - 1 миллисекунд.
const maxTimerDelayMs = 2_147_483_647;
const streamReadTimedOut = Symbol('streamReadTimedOut');

/** Нумерует и учитывает в maxEvents только события, прошедшие фильтры. */
export async function* runStreamSession(
  config: StreamRunConfig,
  sdk: StreamRunSdk,
  clocks: StreamRunSessionDependencies
): AsyncIterable<string> {
  const controller = new AbortController();
  const { stream, runtime } = config;
  let emittedEvents = 0;

  try {
    const responses = createStreamResponses(config, sdk, controller.signal);
    const events = readStreamResponses(responses, runtime, clocks.elapsedNow, controller);

    for await (const response of events) {
      const line = formatStreamRunResponse(response, {
        stream,
        sequence: emittedEvents + 1,
        receivedAt: clocks.now().toISOString(),
        includePings: runtime.includePings,
        includeSubscriptionEvents: runtime.includeSubscriptionEvents,
        raw: runtime.raw
      });

      if (line === undefined) {
        continue;
      }

      yield line;
      emittedEvents += 1;

      if (runtime.maxEvents !== undefined && emittedEvents >= runtime.maxEvents) {
        break;
      }
    }
  }
  finally {
    controller.abort();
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

/** Сбрасывает таймер простоя при любом ответе, включая скрытые ping и подтверждения подписки. */
async function* readStreamResponses(
  responses: AsyncIterable<StreamRunResponse>,
  runtime: StreamRuntime,
  elapsedNow: StreamRunElapsedClock,
  controller: AbortController
): AsyncIterable<StreamRunResponse> {
  const iterator = responses[Symbol.asyncIterator]();
  const startedAt = elapsedNow();
  let lastResponseAt = startedAt;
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
        break;
      }

      pendingRead = undefined;

      if (result.done) {
        break;
      }

      lastResponseAt = elapsedNow();
      yield result.value;
    }
  }
  finally {
    // Незавершённый next() нужно прервать до return(), иначе закрытие может зависнуть.
    if (pendingRead !== undefined) {
      controller.abort();
      await settleCancelledRead(pendingRead);
    }

    // При штатной остановке даём итератору закрыться до отмены RPC в runStreamSession.
    await iterator.return?.();
  }
}

/** Выбирает ближайший срок из ограничений длительности сессии и простоя с последнего ответа. */
function resolveNextTimeoutMs(
  startedAt: number,
  lastResponseAt: number,
  runtime: StreamRuntime,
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
    // Ошибка отмены не должна подменять тайм-аут или исходную ошибку чтения.
  }
}
