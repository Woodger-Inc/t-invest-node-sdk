/**
 * Модуль instrument id CLI options хранит compatibility contract для instrument
 * filters.
 *
 * Здесь допустимы:
 * - канонический `--instrument-id` option schema;
 * - deprecated `--figi` alias для старых CLI-контрактов;
 * - единая проверка конфликта между новым и старым option names;
 *
 * Здесь не должно быть generated request mapping или command-specific option
 * parsing.
 */

import { CliUsageError } from 'icore';

/**
 * Фильтр инструмента с поддержкой прежнего имени figi; конфликт имён проверяет
 * resolver.
 */
export type InstrumentIdAliasOptions = {
  'instrument-id'?: string | undefined;
  figi?: string | undefined;
};

export const instrumentIdWithDeprecatedFigiOptionsSchema = {
  'instrument-id': {
    type: 'string'
  },
  figi: {
    type: 'string'
  }
} as const;

/** Требует один идентификатор инструмента и принимает прежнее имя --figi. */
export function resolveInstrumentIdOption(options: InstrumentIdAliasOptions): string {
  return resolveInstrumentId(options, true) ?? '';
}

/** Разрешает запрос без фильтра и отклоняет одновременную передачу двух имён фильтра. */
export function resolveOptionalInstrumentIdOption(
  options: InstrumentIdAliasOptions
): string | undefined {
  return resolveInstrumentId(options, false);
}

/** Проверяет конфликт --instrument-id и --figi даже при совпадении их значений. */
function resolveInstrumentId(
  options: InstrumentIdAliasOptions,
  required: boolean
): string | undefined {
  const instrumentId = options['instrument-id'];
  const figi = options.figi;

  if (instrumentId !== undefined && figi !== undefined) {
    throw new CliUsageError(
      "Use either '--instrument-id' or deprecated '--figi', not both"
    );
  }

  if (instrumentId !== undefined) {
    return instrumentId;
  }

  if (figi !== undefined) {
    return figi;
  }

  if (required) {
    throw new CliUsageError("Expected '--instrument-id'");
  }

  return undefined;
}
