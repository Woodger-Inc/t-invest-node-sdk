/**
 * Модуль общих CLI-опций собирает схемы bootstrap-команд поверх `icore`.
 *
 * Здесь допустимы общие схемы и преобразования значений, которые нужны
 * нескольким request builders. Разбор argv и проверка schema-level ограничений
 * принадлежат command mechanics `icore`.
 *
 * Здесь не должно быть создания SDK clients, чтения переменных окружения,
 * сборки generated requests или форматирования provider responses.
 */

import {
  CliUsageError,
  mergeOptionsSchema,
  type MergeOptionsSchemas,
  type OptionsSchema
} from 'icore';

type OptionalCommandOptionKeys<TOptions> = {
  [TKey in keyof TOptions]: undefined extends TOptions[TKey] ? TKey : never;
}[keyof TOptions];

type RequiredCommandOptionKeys<TOptions> = Exclude<
  keyof TOptions,
  OptionalCommandOptionKeys<TOptions>
>;

/**
 * Выбранные опции для сборки запроса; поля с допустимым undefined становятся
 * необязательными.
 */
export type CommandRequestOptions<TOptions, TKeys extends keyof TOptions> =
  & Pick<TOptions, Extract<TKeys, RequiredCommandOptionKeys<TOptions>>>
  & Partial<
    Pick<TOptions, Extract<TKeys, OptionalCommandOptionKeys<TOptions>>>
  >;

export const maxInt32 = 2_147_483_647;
const minSupportedDateTimeYear = 1;
const maxSupportedDateTimeYear = 9_999;
const maxDateTimeHour = 23;
const maxDateTimeMinuteOrSecond = 59;
const firstGregorianMonth = 1;
const lastGregorianMonth = 12;

export const sdkOptionsSchema = {
  token: {
    type: 'string'
  },
  endpoint: {
    type: 'string'
  },
  'app-name': {
    type: 'string'
  },
  insecure: {
    type: 'boolean'
  }
} as const satisfies OptionsSchema;

export const positiveSafeIntegerOption = {
  type: 'number',
  integer: true,
  min: 1,
  max: Number.MAX_SAFE_INTEGER
} as const;

export const positiveInt32Option = {
  ...positiveSafeIntegerOption,
  max: maxInt32
} as const;

/** Добавляет общие параметры подключения к схемам команды до разбора аргументов. */
export function withSdkOptions<const TSchemas extends readonly OptionsSchema[]>(
  ...schemas: TSchemas
): MergeOptionsSchemas<readonly [typeof sdkOptionsSchema, ...TSchemas]> {
  return mergeOptionsSchema(sdkOptionsSchema, ...schemas);
}

/** Убирает пробелы вокруг значений и отклоняет пустые элементы, включая завершающую запятую. */
export function parseCommaSeparatedStringListOption(value: string, name: string): string[] {
  const values = value.split(',').map((item) => item.trim());

  if (values.some((item) => item === '')) {
    throw new CliUsageError(`Expected '--${name}' as comma-separated list`);
  }

  return values;
}

/** Требует явный часовой пояс и проверяет календарную дату до преобразования в Date. */
export function parseDateTimeOption(value: string, name: string): Date {
  const match = rfc3339DateTimePattern.exec(value);

  if (match === null || !hasValidDateTimeParts(match)) {
    throw new CliUsageError(
      `Expected '--${name}' as date-time with explicit timezone`
    );
  }

  const date = new Date(value);

  if (
    Number.isNaN(date.getTime())
    || date.getUTCFullYear() < minSupportedDateTimeYear
    || date.getUTCFullYear() > maxSupportedDateTimeYear
  ) {
    throw new CliUsageError(
      `Expected '--${name}' as date-time with explicit timezone`
    );
  }

  return date;
}

/** Отличает пропущенный аргумент от переданной строки. Содержимое проверяет вызывающая команда. */
export function requireStringOption(value: string | undefined, name: string): string {
  if (value === undefined) {
    throw new CliUsageError(`Expected required argument '--${name}'`);
  }

  return value;
}

/** Отдельно сообщает о пропущенном аргументе и о неверном формате даты. */
export function parseRequiredDateTimeOption(value: string | undefined, name: string): Date {
  return parseDateTimeOption(requireStringOption(value, name), name);
}

/** Сравнивает моменты времени с учётом часовых поясов. Для открытого диапазона сравнение не нужно. */
export function assertDateRange(from: Date | undefined, to: Date | undefined): void {
  if (from !== undefined && to !== undefined && from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }
}

export function parseDateRange(fromValue: string | undefined, toValue: string | undefined) {
  const from = parseRequiredDateTimeOption(fromValue, 'from');
  const to = parseRequiredDateTimeOption(toValue, 'to');

  assertDateRange(from, to);

  return { from, to };
}

/** Принимает целое число от 0 до максимума int32. Если опцию пропустили, возвращает 0. */
export function parseOptionalNonNegativeInt32Option(
  value: string | undefined,
  name: string
): number {
  if (value === undefined) {
    return 0;
  }

  if (!/^\d+$/.test(value)) {
    throw new CliUsageError(
      `Expected '--${name}' as integer greater than or equal to 0`
    );
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) {
    throw new CliUsageError(
      `Expected '--${name}' as integer greater than or equal to 0`
    );
  }

  if (parsed > maxInt32) {
    throw new CliUsageError(
      `Expected '--${name}' to be less than or equal to ${maxInt32}`
    );
  }

  return parsed;
}

const rfc3339DateTimePattern =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-](\d{2}):(\d{2}))$/;

/**
 * Проверяет календарь, время и смещение до того, как Date сможет перенести лишние дни в
 * следующий месяц.
 */
function hasValidDateTimeParts(match: RegExpExecArray): boolean {
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = match[7] === undefined ? 0 : Number(match[7]);
  const offsetMinute = match[8] === undefined ? 0 : Number(match[8]);
  const daysInMonth = resolveDaysInMonth(year, month);

  return daysInMonth !== undefined
    && day >= 1
    && day <= daysInMonth
    && hour <= maxDateTimeHour
    && minute <= maxDateTimeMinuteOrSecond
    && second <= maxDateTimeMinuteOrSecond
    && offsetHour <= maxDateTimeHour
    && offsetMinute <= maxDateTimeMinuteOrSecond;
}

/** Учитывает високосный февраль. Для номера месяца вне диапазона 1–12 возвращает undefined. */
function resolveDaysInMonth(year: number, month: number): number | undefined {
  const daysInGregorianMonth = [
    31,
    isGregorianLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31
  ];

  return month >= firstGregorianMonth && month <= lastGregorianMonth
    ? daysInGregorianMonth[month - firstGregorianMonth]
    : undefined;
}

/** Применяет григорианское правило для столетий при проверке 29 февраля. */
function isGregorianLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
