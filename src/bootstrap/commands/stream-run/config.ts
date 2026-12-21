/** Определяет вид потока и проверяет его конфигурацию до открытия SDK. */

import { CliUsageError } from 'icore';
import { parseArray, parseNonEmptyString, rejectUnknownFields, requireObject } from './config-values';
import { parseRuntime, type StreamRuntime } from './runtime-options';
import {
  type MarketDataStreamRequestConfig,
  type MarketDataSubscriptions,
  parseMarketDataStreamRequests,
  parseMarketDataSubscriptions
} from './subscription-options';

/** Имена потоков SDK, поддерживаемых командами stream run и stream record. */
export type StreamName = typeof supportedStreamNames[number];

/**
 * Проверенная конфигурация stream run; состав запросов и подписок зависит от
 * выбранного потока.
 */
export type StreamRunConfig = {
  runtime: StreamRuntime;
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

const supportedStreamNames = [
  'marketdata.marketDataStream',
  'marketdata.marketDataServerSideStream',
  'operations.portfolioStream',
  'operations.positionsStream',
  'orders.tradesStream'
] as const;

const streamNameSet = new Set<string>(supportedStreamNames);

const allowedTopLevelFields = new Set([
  'stream',
  'requests',
  'subscriptions',
  'accounts',
  'runtime',
  'rawRequests'
]);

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
    rejectFields(config, ['accounts'], 'marketdata stream');
    rejectFields(config, ['subscriptions', 'rawRequests'], 'marketdata bidirectional stream');

    return {
      stream,
      requests: parseMarketDataStreamRequests(config['requests']),
      runtime
    };
  }

  if (stream === 'marketdata.marketDataServerSideStream') {
    rejectFields(config, ['accounts'], 'marketdata stream');
    rejectFields(config, ['requests', 'rawRequests'], 'marketdata server-side stream');

    return {
      stream,
      subscriptions: parseMarketDataSubscriptions(config['subscriptions']),
      runtime
    };
  }

  rejectFields(config, ['subscriptions', 'requests', 'rawRequests'], stream);

  return {
    stream,
    accounts: parseAccountIds(config['accounts'], stream),
    runtime
  };
}

/** Поля другого вида потока недопустимы даже со значением null. */
function rejectFields(config: Record<string, unknown>, fields: string[], stream: string): void {
  for (const field of fields) {
    if (config[field] !== undefined) {
      throw new CliUsageError(`Expected '${field}' to be omitted for ${stream} config`);
    }
  }
}

/** Ограничивает выбор методами, для которых команда умеет открыть поток. */
function parseStreamName(value: unknown): StreamName {
  if (typeof value !== 'string') {
    throw new CliUsageError("Expected 'stream' as string");
  }

  if (!streamNameSet.has(value)) {
    throw new CliUsageError(
      `Expected 'stream' as one of: ${supportedStreamNames.join(', ')}`
    );
  }

  return value as StreamName;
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
