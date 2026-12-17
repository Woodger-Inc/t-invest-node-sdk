/**
 * Модуль CLI-команды `instrument search`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { InstrumentType } from '../../../generated/common';
import type { FindInstrumentRequest, FindInstrumentResponse } from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { findInstrumentFormats, formatFindInstrument } from './reporter';

type FindInstrumentSdk = {
  instruments: {
    findInstrument(request: FindInstrumentRequest): Promise<FindInstrumentResponse>;
  };
  close(): void;
};

type InstrumentKindName = typeof findInstrumentKindNames[number];

type FindInstrumentOptions = InferOptions<typeof findInstrumentOptionsSchema>;
type FindInstrumentRequestOptions = CommandRequestOptions<
  FindInstrumentOptions,
  'instrument-kind' | 'api-trade-available' | 'query'
>;

const instrumentKinds = {
  unspecified: InstrumentType.INSTRUMENT_TYPE_UNSPECIFIED,
  bond: InstrumentType.INSTRUMENT_TYPE_BOND,
  share: InstrumentType.INSTRUMENT_TYPE_SHARE,
  currency: InstrumentType.INSTRUMENT_TYPE_CURRENCY,
  etf: InstrumentType.INSTRUMENT_TYPE_ETF,
  futures: InstrumentType.INSTRUMENT_TYPE_FUTURES,
  sp: InstrumentType.INSTRUMENT_TYPE_SP,
  option: InstrumentType.INSTRUMENT_TYPE_OPTION,
  'clearing-certificate': InstrumentType.INSTRUMENT_TYPE_CLEARING_CERTIFICATE
} as const;

const findInstrumentKindNames = Object.keys(instrumentKinds) as Array<
  keyof typeof instrumentKinds
>;

const findInstrumentOptionsSchema = withSdkOptions({
  query: {
    type: 'string',
    required: true
  },
  'instrument-kind': {
    type: 'string',
    choices: findInstrumentKindNames,
    default: 'unspecified'
  },
  'api-trade-available': {
    type: 'boolean',
    default: false
  },
  format: {
    type: 'string',
    choices: findInstrumentFormats,
    default: 'table'
  }
});

export const findInstrumentCommand = sdkCommand<FindInstrumentSdk>().define(
  {
    path: ['instrument', 'search'],
    options: findInstrumentOptionsSchema,
    prepare({ options }) {
      return createFindInstrumentRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.findInstrument(request);

      return formatFindInstrument(response.instruments, format);
    }
  }
);

export function createFindInstrumentRequest(
  options: FindInstrumentRequestOptions
): FindInstrumentRequest {
  return {
    query: options.query,
    instrumentKind:
      instrumentKinds[options['instrument-kind'] as InstrumentKindName],
    apiTradeAvailableFlag: options['api-trade-available']
  };
}
