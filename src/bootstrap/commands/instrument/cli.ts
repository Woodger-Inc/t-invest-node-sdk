/**
 * Модуль CLI-команды `instrument show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type InstrumentRequest, type InstrumentResponse } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentLookupRequestFromOptions,
  instrumentLookupOptionsSchema
} from '../../args/instrument-options';
import { formatInstrument, instrumentFormats } from './reporter';

type InstrumentSdk = {
  instruments: {
    getInstrumentBy(request: InstrumentRequest): Promise<InstrumentResponse>;
  };
};

export const instrumentCommand = defineSdkCommand(
  {
    path: ['instrument', 'show'],
    options: withSdkOptions({
      ...instrumentLookupOptionsSchema,
      format: {
        type: 'string',
        choices: instrumentFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentLookupRequestFromOptions(options);
    }
  },
  async (sdk: InstrumentSdk, request, { format }) => {
    const response = await sdk.instruments.getInstrumentBy(request);

    return formatInstrument(response, format);
  }
);
