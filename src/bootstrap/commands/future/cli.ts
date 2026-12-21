/**
 * Модуль CLI-команды `instrument future show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { FutureResponse, InstrumentRequest } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentLookupRequestFromOptions,
  instrumentLookupOptionsSchema
} from '../../args/instrument-options';
import { formatFuture, futureFormats } from './reporter';

type FutureSdk = {
  instruments: {
    futureBy(request: InstrumentRequest): Promise<FutureResponse>;
  };
};

export const futureCommand = defineSdkCommand(
  {
    path: ['instrument', 'future', 'show'],
    options: withSdkOptions({
      ...instrumentLookupOptionsSchema,
      format: {
        type: 'string',
        choices: futureFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentLookupRequestFromOptions(options);
    }
  },
  async (sdk: FutureSdk, request, { format }) => {
    const response = await sdk.instruments.futureBy(request);

    return formatFuture(response, format);
  }
);
