/** Проверки значений JSON сохраняют путь к полю в сообщении об ошибке. */

import { CliUsageError } from 'icore';

/** Отклоняет строку из одних пробелов, сохраняя исходное написание допустимого значения. */
export function parseNonEmptyString(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new CliUsageError(`Expected '${path}' as non-empty string`);
  }

  return value;
}

/** Отличает пропущенную настройку от явного false и отклоняет строковые значения. */
export function parseOptionalBoolean(value: unknown, path: string): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'boolean') {
    throw new CliUsageError(`Expected '${path}' as boolean`);
  }

  return value;
}

/** Принимает только положительные целые числа, которые JavaScript может представить точно. */
export function parsePositiveInteger(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new CliUsageError(`Expected '${path}' as positive integer`);
  }

  return value;
}

/** Проверяет форму списка и оставляет проверку его элементов разбору конкретной подписки. */
export function parseArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new CliUsageError(`Expected '${path}' as array`);
  }

  return value;
}

/** Исключает массивы и null перед проверкой именованных полей объекта JSON. */
export function requireObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new CliUsageError(`Expected '${path}' as object`);
  }

  return value as Record<string, unknown>;
}

/** Сообщает о первом неизвестном поле с указанием его расположения в конфигурации. */
export function rejectUnknownFields(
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
