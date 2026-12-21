/**
 * Общие parsers CLI-аргументов для instruments-команд.
 *
 * Здесь допустим только разбор shared request fragments generated
 * InstrumentsService. Command-specific flags остаются в конкретных командах.
 */

import { InstrumentStatus } from '../../generated/common';
import {
  InstrumentIdType,
  type InstrumentRequest,
  type InstrumentsRequest
} from '../../generated/instruments';
import { CliUsageError, parseOptions, type RawOptionValue } from 'icore';

type InstrumentIdTypeName = keyof typeof instrumentIdTypes;

type InstrumentStatusName = keyof typeof instrumentStatuses;

const instrumentIdTypes = {
  figi: InstrumentIdType.INSTRUMENT_ID_TYPE_FIGI,
  ticker: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
  uid: InstrumentIdType.INSTRUMENT_ID_TYPE_UID,
  'position-uid': InstrumentIdType.INSTRUMENT_ID_TYPE_POSITION_UID
} as const;

const instrumentIdTypeNames = Object.keys(
  instrumentIdTypes
) as InstrumentIdTypeName[];

const instrumentLookupIdOptionsSchema = {
  id: {
    type: 'string',
    required: true
  }
} as const;

const instrumentLookupIdTypeOptionsSchema = {
  'id-type': {
    type: 'string',
    choices: instrumentIdTypeNames,
    required: true
  }
} as const;

const instrumentLookupClassCodeOptionsSchema = {
  'class-code': {
    type: 'string'
  }
} as const;

export const instrumentLookupOptionsSchema = {
  id: {
    type: 'string'
  },
  'id-type': {
    type: 'string',
    choices: instrumentIdTypeNames
  },
  ...instrumentLookupClassCodeOptionsSchema
} as const;

const instrumentStatuses = {
  unspecified: InstrumentStatus.INSTRUMENT_STATUS_UNSPECIFIED,
  base: InstrumentStatus.INSTRUMENT_STATUS_BASE,
  all: InstrumentStatus.INSTRUMENT_STATUS_ALL
} as const;

const instrumentStatusNames = Object.keys(
  instrumentStatuses
) as InstrumentStatusName[];

export const instrumentStatusOptionsSchema = {
  'instrument-status': {
    type: 'string',
    choices: instrumentStatusNames,
    default: 'base'
  }
} as const;

/** При поиске по тикеру требует код класса, чтобы различать одноимённые инструменты. */
export function createInstrumentLookupRequestFromOptions(
  options: {
    id?: string | undefined;
    'id-type'?: InstrumentIdTypeName | undefined;
    'class-code'?: string | undefined;
  }
): InstrumentRequest {
  const idType = parseOptions(
    instrumentLookupIdTypeOptionsSchema,
    toDefinedRawOptionValues({ 'id-type': options['id-type'] })
  )['id-type'];
  const classCode = options['class-code'] ?? '';

  if (
    instrumentIdTypes[idType] === InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER
    && classCode === ''
  ) {
    throw new CliUsageError(
      "Expected required argument '--class-code' when '--id-type=ticker'"
    );
  }

  const id = parseOptions(
    instrumentLookupIdOptionsSchema,
    toDefinedRawOptionValues({ id: options.id })
  ).id;

  return {
    id,
    idType: instrumentIdTypes[idType],
    classCode
  };
}

/** Переводит проверенное схемой имя статуса в значение перечисления T-Invest. */
export function createInstrumentsRequestFromOptions(
  options: { 'instrument-status': InstrumentStatusName }
): InstrumentsRequest {
  return {
    instrumentStatus: instrumentStatuses[options['instrument-status']]
  };
}

/**
 * Пропускает отсутствующие параметры, чтобы icore применил значения по умолчанию и проверил
 * обязательные поля.
 */
function toDefinedRawOptionValues(
  options: Record<string, RawOptionValue | undefined>
): Record<string, RawOptionValue> {
  const result: Record<string, RawOptionValue> = {};

  for (const [name, value] of Object.entries(options)) {
    if (value !== undefined) {
      result[name] = value;
    }
  }

  return result;
}
