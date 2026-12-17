/**
 * Модуль stream run config описывает JSON contract для stream sessions.
 *
 * Здесь допустимы:
 * - валидация stream config до создания SDK;
 * - нормализация полей проверенной конфигурации;
 * - runtime defaults для долгоживущих stream-команд;
 *
 * Здесь не должно быть SDK calls или stdout/stderr output logic.
 */

import { SubscriptionInterval } from '../../../generated/marketdata';
import { CliUsageError } from 'icore';
import { maxInt32 } from '../../args/command-options';

/** Имена потоков SDK, поддерживаемых командой stream run. */
export type StreamRunStreamName = typeof streamRunStreamNames[number];

/**
 * Ограничения потоковой сессии и настройки фильтрации и представления её
 * событий.
 */
export type StreamRunRuntime = {
  format: 'jsonl';
  maxEvents?: number | undefined;
  durationMs?: number | undefined;
  idleTimeoutMs?: number | undefined;
  includePings: boolean;
  includeSubscriptionEvents: boolean;
  raw: boolean;
};

/**
 * Проверенная конфигурация stream run; состав запросов и подписок зависит от
 * выбранного потока.
 */
export type StreamRunConfig = {
  runtime: StreamRunRuntime;
} & (
  | {
    stream: 'marketdata.marketDataStream';
    requests: MarketDataStreamRequestConfig[];
    accounts?: never;
    subscriptions?: never;
  }
  | {
    stream: 'marketdata.marketDataServerSideStream';
    subscriptions: MarketDataSubscriptions;
    accounts?: never;
    requests?: never;
  }
  | {
    stream: 'operations.portfolioStream' | 'operations.positionsStream'
      | 'orders.tradesStream';
    accounts: string[];
    requests?: never;
    subscriptions?: never;
  }
);

/**
 * Описание одного начального запроса подписки или получения подписок для
 * двустороннего потока.
 */
export type MarketDataStreamRequestConfig =
  | {
    type: 'subscribeCandles';
    instruments: CandleSubscriptionConfig[];
  }
  | {
    type: 'subscribeOrderBook';
    instruments: OrderBookSubscriptionConfig[];
  }
  | {
    type: 'subscribeTrades' | 'subscribeInfo' | 'subscribeLastPrice';
    instruments: InstrumentSubscriptionConfig[];
  }
  | {
    type: 'getMySubscriptions';
  };

/** Наборы подписок для серверного потока marketDataServerSideStream. */
export type MarketDataSubscriptions = {
  candles?: CandleSubscriptionConfig[] | undefined;
  orderBooks?: OrderBookSubscriptionConfig[] | undefined;
  trades?: InstrumentSubscriptionConfig[] | undefined;
  info?: InstrumentSubscriptionConfig[] | undefined;
  lastPrices?: InstrumentSubscriptionConfig[] | undefined;
};

/** Инструмент, интервал и режим ожидания закрытия свечи для подписки. */
export type CandleSubscriptionConfig = InstrumentSubscriptionConfig & {
  interval: SubscriptionInterval;
  waitingClose: boolean;
};

/** Инструмент и глубина стакана для подписки на его обновления. */
export type OrderBookSubscriptionConfig = InstrumentSubscriptionConfig & {
  depth: number;
};

/** Общая часть подписки, задающая идентификатор инструмента. */
export type InstrumentSubscriptionConfig = {
  instrumentId: string;
};

type MarketDataStreamRequestType =
  typeof allowedMarketDataStreamRequestTypes[number];

export const streamRunStreamNames = [
  'marketdata.marketDataStream',
  'marketdata.marketDataServerSideStream',
  'operations.portfolioStream',
  'operations.positionsStream',
  'orders.tradesStream'
] as const;

const streamRunStreamNameSet = new Set<string>(streamRunStreamNames);

const allowedTopLevelFields = new Set([
  'stream',
  'requests',
  'subscriptions',
  'accounts',
  'runtime',
  'rawRequests'
]);

const allowedRuntimeFields = new Set([
  'format',
  'maxEvents',
  'durationMs',
  'idleTimeoutMs',
  'includePings',
  'includeSubscriptionEvents',
  'raw'
]);

const allowedSubscriptionFields = new Set([
  'candles',
  'orderBooks',
  'trades',
  'info',
  'lastPrices'
]);

const allowedMarketDataStreamRequestTypes = [
  'subscribeCandles',
  'subscribeOrderBook',
  'subscribeTrades',
  'subscribeInfo',
  'subscribeLastPrice',
  'getMySubscriptions'
] as const;

const allowedMarketDataStreamRequestTypeSet = new Set<string>(
  allowedMarketDataStreamRequestTypes
);

const candleIntervalAliases = {
  '1min': SubscriptionInterval.SUBSCRIPTION_INTERVAL_ONE_MINUTE,
  '5min': SubscriptionInterval.SUBSCRIPTION_INTERVAL_FIVE_MINUTES
} as const;

/** Разбирает JSON до запуска SDK. Отклоняет неизвестные поля и параметры других видов потоков. */
export function parseStreamRunConfig(json: string): StreamRunConfig {
  let value: unknown;

  try {
    value = JSON.parse(json);
  }
  catch {
    throw new CliUsageError('Expected stream config as JSON object');
  }

  const config = requireObject(value, 'stream config');
  rejectUnknownFields(config, allowedTopLevelFields, 'stream config');

  const stream = parseStreamName(config['stream']);
  const runtime = parseRuntime(config['runtime']);

  if (stream === 'marketdata.marketDataStream') {
    assertAbsent(
      config['accounts'],
      "Expected 'accounts' to be omitted for marketdata stream config"
    );
    assertAbsent(
      config['subscriptions'],
      "Expected 'subscriptions' to be omitted for marketdata bidirectional stream config"
    );
    assertAbsent(
      config['rawRequests'],
      "Expected 'rawRequests' to be omitted for marketdata bidirectional stream config"
    );

    return {
      stream,
      requests: parseMarketDataStreamRequests(config['requests']),
      runtime
    };
  }

  if (stream === 'marketdata.marketDataServerSideStream') {
    assertAbsent(
      config['accounts'],
      "Expected 'accounts' to be omitted for marketdata stream config"
    );
    assertAbsent(
      config['requests'],
      "Expected 'requests' to be omitted for marketdata server-side stream config"
    );
    assertAbsent(
      config['rawRequests'],
      "Expected 'rawRequests' to be omitted for marketdata server-side stream config"
    );

    return {
      stream,
      subscriptions: parseMarketDataSubscriptions(config['subscriptions']),
      runtime
    };
  }

  assertAbsent(
    config['subscriptions'],
    `Expected 'subscriptions' to be omitted for ${stream} config`
  );
  assertAbsent(
    config['requests'],
    `Expected 'requests' to be omitted for ${stream} config`
  );
  assertAbsent(
    config['rawRequests'],
    `Expected 'rawRequests' to be omitted for ${stream} config`
  );

  return {
    stream,
    accounts: parseAccountIds(config['accounts'], stream),
    runtime
  };
}

/** Ограничивает выбор методами, для которых команда умеет открыть поток. */
function parseStreamName(value: unknown): StreamRunStreamName {
  if (typeof value !== 'string') {
    throw new CliUsageError("Expected 'stream' as string");
  }

  if (!streamRunStreamNameSet.has(value)) {
    throw new CliUsageError(
      `Expected 'stream' as one of: ${streamRunStreamNames.join(', ')}`
    );
  }

  return value as StreamRunStreamName;
}

/** Проверяет настройки сессии отдельно от подписок и применяет значения по умолчанию. */
function parseRuntime(value: unknown): StreamRunRuntime {
  if (value === undefined) {
    return createDefaultRuntime();
  }

  const runtime = requireObject(value, 'runtime');
  rejectUnknownFields(runtime, allowedRuntimeFields, 'runtime');

  return {
    format: parseRuntimeFormat(runtime['format']),
    maxEvents: parseOptionalPositiveInteger(
      runtime['maxEvents'],
      'runtime.maxEvents'
    ),
    durationMs: parseOptionalPositiveInteger(
      runtime['durationMs'],
      'runtime.durationMs'
    ),
    idleTimeoutMs: parseOptionalPositiveInteger(
      runtime['idleTimeoutMs'],
      'runtime.idleTimeoutMs'
    ),
    includePings:
      parseOptionalBoolean(runtime['includePings'], 'runtime.includePings')
        ?? false,
    includeSubscriptionEvents: parseOptionalBoolean(
      runtime['includeSubscriptionEvents'],
      'runtime.includeSubscriptionEvents'
    ) ?? true,
    raw: parseOptionalBoolean(runtime['raw'], 'runtime.raw') ?? false
  };
}

/** Создаёт отдельные настройки для каждой сессии без ограничений по времени и числу событий. */
function createDefaultRuntime(): StreamRunRuntime {
  return {
    format: 'jsonl',
    includePings: false,
    includeSubscriptionEvents: true,
    raw: false
  };
}

/** Фиксирует JSONL как единственный формат потока, включая случай без явного выбора. */
function parseRuntimeFormat(value: unknown): 'jsonl' {
  if (value === undefined || value === 'jsonl') {
    return 'jsonl';
  }

  throw new CliUsageError("Expected 'runtime.format' as one of: jsonl");
}

/** Для двунаправленного потока требует хотя бы один начальный запрос и сохраняет их порядок. */
function parseMarketDataStreamRequests(value: unknown): MarketDataStreamRequestConfig[] {
  const requests = parseArray(value, 'requests').map(
    parseMarketDataStreamRequest
  );

  if (requests.length === 0) {
    throw new CliUsageError(
      "Expected 'requests' to contain at least one market data stream request"
    );
  }

  return requests;
}

/** Выбирает поля по типу запроса. Для получения списка подписок разрешает только поле type. */
function parseMarketDataStreamRequest(value: unknown): MarketDataStreamRequestConfig {
  const request = requireObject(value, 'requests[]');
  const requestType = parseMarketDataStreamRequestType(request['type']);
  const allowedFields = requestType === 'getMySubscriptions'
    ? new Set(['type'])
    : new Set(['type', 'instruments']);

  rejectUnknownFields(request, allowedFields, 'requests[]');

  switch (requestType) {
    case 'subscribeCandles': {
      const instruments = parseArray(
        request['instruments'],
        'requests[].instruments'
      )
        .map((item) =>
          parseCandleSubscription(item, 'requests[].instruments[]')
        );

      validateCandlesWaitingClose(instruments);

      return {
        type: requestType,
        instruments
      };
    }

    case 'subscribeOrderBook':
      return {
        type: requestType,
        instruments: parseArray(
          request['instruments'],
          'requests[].instruments'
        )
          .map((item) =>
            parseOrderBookSubscription(item, 'requests[].instruments[]')
          )
      };

    case 'subscribeTrades':
    case 'subscribeInfo':
    case 'subscribeLastPrice':
      return {
        type: requestType,
        instruments: parseArray(
          request['instruments'],
          'requests[].instruments'
        )
          .map((item) =>
            parseInstrumentSubscription(item, 'requests[].instruments[]')
          )
      };

    case 'getMySubscriptions':
      return {
        type: requestType
      };
  }
}

/** Отклоняет типы сообщений, для которых у CLI нет преобразования в запрос gRPC. */
function parseMarketDataStreamRequestType(value: unknown): MarketDataStreamRequestType {
  if (typeof value !== 'string') {
    throw new CliUsageError("Expected 'requests[].type' as string");
  }

  if (!allowedMarketDataStreamRequestTypeSet.has(value)) {
    throw new CliUsageError(
      `Expected 'requests[].type' as one of: ${
        allowedMarketDataStreamRequestTypes.join(', ')
      }`
    );
  }

  return value as MarketDataStreamRequestType;
}

/** Для серверного потока требует хотя бы одну непустую подписку и проверяет общий режим свечей. */
function parseMarketDataSubscriptions(value: unknown): MarketDataSubscriptions {
  const subscriptions = requireObject(value, 'subscriptions');
  rejectUnknownFields(
    subscriptions,
    allowedSubscriptionFields,
    'subscriptions'
  );

  const result = {
    candles: parseOptionalArray(
      subscriptions['candles'],
      'subscriptions.candles'
    )
      ?.map((item) => parseCandleSubscription(item, 'subscriptions.candles[]')),
    orderBooks: parseOptionalArray(
      subscriptions['orderBooks'],
      'subscriptions.orderBooks'
    )
      ?.map((item) =>
        parseOrderBookSubscription(item, 'subscriptions.orderBooks[]')
      ),
    trades: parseOptionalArray(subscriptions['trades'], 'subscriptions.trades')
      ?.map((item) =>
        parseInstrumentSubscription(item, 'subscriptions.trades[]')
      ),
    info: parseOptionalArray(subscriptions['info'], 'subscriptions.info')
      ?.map((item) =>
        parseInstrumentSubscription(item, 'subscriptions.info[]')
      ),
    lastPrices: parseOptionalArray(
      subscriptions['lastPrices'],
      'subscriptions.lastPrices'
    )
      ?.map((item) =>
        parseInstrumentSubscription(item, 'subscriptions.lastPrices[]')
      )
  };

  const hasSubscriptions = Object.values(result).some((items) =>
    (items?.length ?? 0) > 0
  );

  if (!hasSubscriptions) {
    throw new CliUsageError(
      "Expected 'subscriptions' to contain at least one market data subscription"
    );
  }

  if (result.candles !== undefined) {
    validateCandlesWaitingClose(result.candles);
  }

  return result;
}

/** Проверяет интервал и по умолчанию разрешает обновления до закрытия свечи. */
function parseCandleSubscription(value: unknown, path: string): CandleSubscriptionConfig {
  const candle = requireObject(value, path);
  rejectUnknownFields(
    candle,
    new Set(['instrumentId', 'interval', 'waitingClose']),
    path
  );

  return {
    instrumentId: parseNonEmptyString(
      candle['instrumentId'],
      `${path}.instrumentId`
    ),
    interval: parseCandleInterval(candle['interval'], `${path}.interval`),
    waitingClose: parseOptionalBoolean(
      candle['waitingClose'],
      `${path}.waitingClose`
    ) ?? false
  };
}

/** Ограничивает глубину стакана положительными значениями, представимыми в поле int32. */
function parseOrderBookSubscription(value: unknown, path: string): OrderBookSubscriptionConfig {
  const orderBook = requireObject(value, path);
  rejectUnknownFields(
    orderBook,
    new Set(['instrumentId', 'depth']),
    path
  );

  const instrumentId = parseNonEmptyString(
    orderBook['instrumentId'],
    `${path}.instrumentId`
  );

  const depth = parsePositiveInteger(orderBook['depth'], `${path}.depth`);

  if (depth > maxInt32) {
    throw new CliUsageError(
      `Expected '${path}.depth' to be less than or equal to ${maxInt32}`
    );
  }

  return {
    instrumentId,
    depth
  };
}

/** Для подписок без дополнительных настроек разрешает только идентификатор инструмента. */
function parseInstrumentSubscription(value: unknown, path: string): InstrumentSubscriptionConfig {
  const instrument = requireObject(value, path);
  rejectUnknownFields(instrument, new Set(['instrumentId']), path);

  return {
    instrumentId: parseNonEmptyString(
      instrument['instrumentId'],
      `${path}.instrumentId`
    )
  };
}

/** Сопоставляет обозначения интервала из JSON с поддерживаемыми значениями перечисления gRPC. */
function parseCandleInterval(value: unknown, path: string): SubscriptionInterval {
  if (typeof value !== 'string') {
    throw new CliUsageError(`Expected '${path}' as string`);
  }

  if (!Object.hasOwn(candleIntervalAliases, value)) {
    throw new CliUsageError(`Expected '${path}' as one of: 1min, 5min`);
  }

  return candleIntervalAliases[value as keyof typeof candleIntervalAliases];
}

/** Для потока по счетам требует непустой список с непустым идентификатором в каждой позиции. */
function parseAccountIds(value: unknown, stream: string): string[] {
  const accounts = parseArray(value, 'accounts').map((item) =>
    parseNonEmptyString(item, 'accounts[]')
  );

  if (accounts.length === 0) {
    throw new CliUsageError(
      `Expected 'accounts' to contain at least one account id for ${stream}`
    );
  }

  return accounts;
}

/** Отклоняет строку из одних пробелов, сохраняя исходное написание допустимого значения. */
function parseNonEmptyString(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new CliUsageError(`Expected '${path}' as non-empty string`);
  }

  return value;
}

/** Отличает пропущенную настройку от явного false и отклоняет строковые значения. */
function parseOptionalBoolean(value: unknown, path: string): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'boolean') {
    throw new CliUsageError(`Expected '${path}' as boolean`);
  }

  return value;
}

/** Оставляет ограничение выключенным при пропуске поля. Явный ноль считается ошибкой. */
function parseOptionalPositiveInteger(value: unknown, path: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  return parsePositiveInteger(value, path);
}

/** Принимает только положительные целые числа, которые JavaScript может представить точно. */
function parsePositiveInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new CliUsageError(`Expected '${path}' as positive integer`);
  }

  return value;
}

/** Сохраняет различие между отсутствующим списком подписок и переданным пустым списком. */
function parseOptionalArray(value: unknown, path: string): unknown[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  return parseArray(value, path);
}

/** Проверяет форму списка и оставляет проверку его элементов разбору конкретной подписки. */
function parseArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new CliUsageError(`Expected '${path}' as array`);
  }

  return value;
}

/** Исключает массивы и null перед проверкой именованных полей объекта JSON. */
function requireObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new CliUsageError(`Expected '${path}' as object`);
  }

  return value as Record<string, unknown>;
}

/** Сообщает о первом неизвестном поле с указанием его расположения в конфигурации. */
function rejectUnknownFields(
  value: Record<string, unknown>,
  allowedFields: Set<string>,
  path: string
): void {
  for (const field of Object.keys(value)) {
    if (!allowedFields.has(field)) {
      throw new CliUsageError(`Unexpected '${path}.${field}'`);
    }
  }
}

/** Отклоняет неприменимое к выбранному потоку поле даже при явном значении null. */
function assertAbsent(value: unknown, message: string): void {
  if (value !== undefined) {
    throw new CliUsageError(message);
  }
}

/** Возвращает общий флаг запроса свечей. Для пустой группы использует false. */
export function resolveCandlesWaitingClose(candles: CandleSubscriptionConfig[]): boolean {
  validateCandlesWaitingClose(candles);

  return candles[0]?.waitingClose ?? false;
}

/** Запрещает смешивать режимы закрытия свечей, поскольку gRPC задаёт флаг на весь запрос. */
function validateCandlesWaitingClose(candles: CandleSubscriptionConfig[]): void {
  const waitingClose = candles[0]?.waitingClose ?? false;

  if (candles.some((item) => item.waitingClose !== waitingClose)) {
    throw new CliUsageError(
      "Expected 'subscriptions.candles[].waitingClose' to be the same for one request"
    );
  }
}
