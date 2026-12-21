/** Начальные запросы двустороннего потока и подписки серверного потока рыночных данных. */

import { CliUsageError } from 'icore';
import { SubscriptionInterval } from '../../../generated/marketdata';
import { maxInt32 } from '../../args/command-options';
import {
  parseArray,
  parseNonEmptyString,
  parseOptionalBoolean,
  parsePositiveInteger,
  rejectUnknownFields,
  requireObject
} from './config-values';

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

/** Для двунаправленного потока требует хотя бы один начальный запрос и сохраняет их порядок. */
export function parseMarketDataStreamRequests(value: unknown): MarketDataStreamRequestConfig[] {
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

/** Запрос списка текущих подписок не принимает инструменты. */
function parseMarketDataStreamRequest(value: unknown): MarketDataStreamRequestConfig {
  const request = requireObject(value, 'requests[]');
  const type = parseMarketDataStreamRequestType(request['type']);

  if (type === 'getMySubscriptions') {
    rejectUnknownFields(request, new Set(['type']), 'requests[]');

    return { type };
  }

  rejectUnknownFields(request, new Set(['type', 'instruments']), 'requests[]');

  const items = parseArray(request['instruments'], 'requests[].instruments');
  const path = 'requests[].instruments[]';

  switch (type) {
    case 'subscribeCandles': {
      const instruments = items.map((item) => parseCandleSubscription(item, path));

      validateCandlesWaitingClose(instruments);

      return { type, instruments };
    }

    case 'subscribeOrderBook':
      return { type, instruments: items.map((item) => parseOrderBookSubscription(item, path)) };

    case 'subscribeTrades':
    case 'subscribeInfo':
    case 'subscribeLastPrice':
      return { type, instruments: items.map((item) => parseInstrumentSubscription(item, path)) };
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

/** Для серверного потока требуется хотя бы одна непустая подписка. */
export function parseMarketDataSubscriptions(value: unknown): MarketDataSubscriptions {
  const fields = requireObject(value, 'subscriptions');
  rejectUnknownFields(fields, allowedSubscriptionFields, 'subscriptions');

  const subscriptions = {
    candles: parseSubscriptionList(fields, 'candles', parseCandleSubscription),
    orderBooks: parseSubscriptionList(fields, 'orderBooks', parseOrderBookSubscription),
    trades: parseSubscriptionList(fields, 'trades', parseInstrumentSubscription),
    info: parseSubscriptionList(fields, 'info', parseInstrumentSubscription),
    lastPrices: parseSubscriptionList(fields, 'lastPrices', parseInstrumentSubscription)
  };

  if (!Object.values(subscriptions).some((items) => (items?.length ?? 0) > 0)) {
    throw new CliUsageError(
      "Expected 'subscriptions' to contain at least one market data subscription"
    );
  }

  if (subscriptions.candles !== undefined) {
    validateCandlesWaitingClose(subscriptions.candles);
  }

  return subscriptions;
}

/** Отсутствующая подписка и пустой список имеют разные представления в запросе. */
function parseSubscriptionList<T>(
  fields: Record<string, unknown>,
  name: keyof MarketDataSubscriptions,
  parseItem: (value: unknown, path: string) => T
): T[] | undefined {
  const value = fields[name];

  if (value === undefined) {
    return undefined;
  }

  const path = `subscriptions.${name}`;

  return parseArray(value, path).map((item) => parseItem(item, `${path}[]`));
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
