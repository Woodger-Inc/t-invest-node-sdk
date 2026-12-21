/**
 * Модуль CLI-команды `instrument future list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { FuturesResponse, InstrumentsRequest } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentsRequestFromOptions,
  instrumentStatusOptionsSchema
} from '../../args/instrument-options';
import { formatFutures, futuresFormats } from './reporter';

type FuturesSdk = {
  instruments: {
    futures(request: InstrumentsRequest): Promise<FuturesResponse>;
  };
};

export const futuresCommand = defineSdkCommand(
  {
    path: ['instrument', 'future', 'list'],
    options: withSdkOptions({
      ...instrumentStatusOptionsSchema,
      format: {
        type: 'string',
        choices: futuresFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentsRequestFromOptions(options);
    }
  },
  async (sdk: FuturesSdk, request, { format }) => {
    const response = await sdk.instruments.futures(request);

    return formatFutures(response.instruments, format);
  }
);
