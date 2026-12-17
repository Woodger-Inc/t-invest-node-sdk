/**
 * Модуль side-effect command args хранит общую защиту mutating CLI-команд.
 *
 * Здесь допустимы:
 * - общий `--confirm` contract;
 * - применение package config policy для side-effect confirmation;
 * - parsing денежных decimal values для generated quotation;
 * - ошибки, останавливающие side-effect command до SDK call;
 *
 * Здесь не должно быть конкретных order/sandbox request mappings.
 */

import type { Quotation } from '../../generated/common';
import { CliUsageError } from 'icore';
import { defaultConfig } from '../sdk-config';

// Quotation.nano хранит дробную часть в наноединицах.
const quotationFractionDigits = 9;

export const sideEffectConfirmationOptionsSchema = {
  confirm: {
    type: 'boolean'
  }
} as const;

/** Прерывает изменяющую данные команду до вызова SDK, если настройки требуют --confirm. */
export function assertSideEffectConfirmed(
  confirm: boolean | undefined,
  requireConfirmation: boolean = defaultConfig.requireSideEffectConfirmation
): void {
  if (requireConfirmation && confirm !== true) {
    throw new CliUsageError(
      "Expected '--confirm' to execute side-effect command"
    );
  }
}

/** Разбирает положительное число с точностью до девяти знаков после точки без округления. */
export function parsePositiveQuotationOption(value: string, name: string): Quotation {
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,9})?$/.test(value)) {
    throw new CliUsageError(decimalErrorMessage(name));
  }

  const [unitsText, fractionText = ''] = value.split('.');
  const units = Number(unitsText);
  const nano = Number(fractionText.padEnd(quotationFractionDigits, '0'));

  if (!Number.isSafeInteger(units) || units === 0 && nano === 0) {
    throw new CliUsageError(decimalErrorMessage(name));
  }

  return {
    units,
    nano
  };
}

/** Оставляет цену незаданной при пропуске опции. Явный ноль считается ошибкой. */
export function parseOptionalPositiveQuotationOption(
  value: string | undefined,
  name: string
): Quotation | undefined {
  return value === undefined
    ? undefined
    : parsePositiveQuotationOption(value, name);
}

/** Указывает имя опции и допустимую точность, не выводя переданное значение. */
function decimalErrorMessage(name: string): string {
  return `Expected '--${name}' as decimal greater than 0 with up to ${quotationFractionDigits} fractional digits`;
}
