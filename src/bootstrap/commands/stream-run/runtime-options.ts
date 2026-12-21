/** Настройки вывода и ограничения потоковой сессии из раздела runtime. */

import { CliUsageError } from 'icore';
import {
  parseOptionalBoolean,
  parsePositiveInteger,
  rejectUnknownFields,
  requireObject
} from './config-values';

/**
 * Ограничения потоковой сессии и настройки фильтрации и представления её
 * событий.
 */
export type StreamRuntime = {
  format: 'jsonl';
  maxEvents?: number | undefined;
  durationMs?: number | undefined;
  idleTimeoutMs?: number | undefined;
  includePings: boolean;
  includeSubscriptionEvents: boolean;
  raw: boolean;
};

const allowedRuntimeFields = new Set([
  'format',
  'maxEvents',
  'durationMs',
  'idleTimeoutMs',
  'includePings',
  'includeSubscriptionEvents',
  'raw'
]);

/** Проверяет настройки сессии отдельно от подписок и применяет значения по умолчанию. */
export function parseRuntime(value: unknown): StreamRuntime {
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
function createDefaultRuntime(): StreamRuntime {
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

/** Оставляет ограничение выключенным при пропуске поля. Явный ноль считается ошибкой. */
function parseOptionalPositiveInteger(value: unknown, path: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  return parsePositiveInteger(value, path);
}
