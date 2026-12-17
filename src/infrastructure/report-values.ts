/**
 * Модуль преобразует скалярные provider DTO в стабильные значения CLI-отчётов.
 *
 * Здесь не должно быть имён команд, форм конкретных отчётов, renderers или
 * доставки в stdout/stderr.
 */

import type { ReportMoney } from '../application/reports/money.report';
import type { MoneyValue, Quotation } from '../generated/common';

type DecimalValue = {
  units: number;
  nano: number;
};

/** Для отчёта переводит дату в ISO 8601 по UTC, а пропуск оставляет пустой строкой. */
export function formatReportDate(value: Date | undefined): string {
  return value?.toISOString() ?? '';
}

/** Складывает целую и дробную части в наноединицах и убирает конечные нули дроби без округления. */
export function formatReportDecimal(value: DecimalValue | undefined): string {
  if (value === undefined) {
    return '';
  }

  const nanosPerUnit = 1_000_000_000n;
  // MoneyValue.nano и Quotation.nano хранят наноединицы.
  const nanoFractionDigits = 9;
  const totalNanos = BigInt(value.units) * nanosPerUnit + BigInt(value.nano);
  const sign = totalNanos < 0n ? '-' : '';
  const absoluteNanos = totalNanos < 0n ? -totalNanos : totalNanos;
  const units = absoluteNanos / nanosPerUnit;
  const nanos = absoluteNanos % nanosPerUnit;

  if (nanos === 0n) {
    return `${sign}${units}`;
  }

  const fraction = nanos.toString()
    .padStart(nanoFractionDigits, '0')
    .replace(/0+$/, '');

  return `${sign}${units}.${fraction}`;
}

/** Сохраняет валюту и точную строку суммы. Пропущенную сумму отличает от нуля по значению null. */
export function toReportMoney(value: MoneyValue): ReportMoney;
export function toReportMoney(value: MoneyValue | undefined): ReportMoney | null;
export function toReportMoney(value: MoneyValue | undefined): ReportMoney | null {
  if (value === undefined) {
    return null;
  }

  return {
    currency: value.currency,
    amount: formatReportDecimal(value)
  };
}

/** Для таблицы оставляет пустую ячейку без суммы и опускает разделитель при пустом коде валюты. */
export function formatReportMoneyText(value: ReportMoney | null | undefined): string {
  if (value == null) {
    return '';
  }

  return value.currency === ''
    ? value.amount
    : `${value.amount} ${value.currency}`;
}

/** Передаёт котировку без валюты в десятичном формате отчёта, а пропуск — пустой строкой. */
export function formatReportQuotation(value: Quotation | undefined): string {
  return formatReportDecimal(value);
}
