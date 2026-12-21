/** Преобразование цены и суммы пополнения в Quotation без округления. */
import type { Quotation } from '../../generated/common';
import { CliUsageError } from 'icore';

// Quotation.nano хранит дробную часть в наноединицах.
const quotationFractionDigits = 9;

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
