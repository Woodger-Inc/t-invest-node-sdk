/**
 * Модуль CLI-команды `instrument share list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type InstrumentsRequest, type SharesResponse } from '../../../generated/instruments';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentsRequestFromOptions,
  instrumentStatusOptionsSchema
} from '../../args/instruments-args';
import { formatShares, sharesFormats } from './reporter';

type SharesSdk = {
  instruments: {
    shares(request: InstrumentsRequest): Promise<SharesResponse>;
  };
  close(): void;
};

export const sharesCommand = sdkCommand<SharesSdk>().define(
  {
    path: ['instrument', 'share', 'list'],
    options: withSdkOptions({
      ...instrumentStatusOptionsSchema,
      format: {
        type: 'string',
        choices: sharesFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentsRequestFromOptions(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.shares(request);

      return formatShares(response.instruments, format);
    }
  }
);
