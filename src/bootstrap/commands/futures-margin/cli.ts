/**
 * Модуль CLI-команды `instrument future margin`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import {
  GetFuturesMarginRequest,
  type GetFuturesMarginResponse
} from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import {
  instrumentIdWithDeprecatedFigiOptionsSchema,
  resolveInstrumentIdOption
} from '../../args/instrument-id-options';
import { formatFuturesMargin, futuresMarginFormats } from './reporter';

type FuturesMarginSdk = {
  instruments: {
    getFuturesMargin(request: GetFuturesMarginRequest): Promise<GetFuturesMarginResponse>;
  };
  close(): void;
};

type FuturesMarginOptions = InferOptions<typeof futuresMarginOptionsSchema>;
type FuturesMarginRequestOptions = CommandRequestOptions<
  FuturesMarginOptions,
  'instrument-id' | 'figi'
>;

const futuresMarginOptionsSchema = withSdkOptions({
  ...instrumentIdWithDeprecatedFigiOptionsSchema,
  format: {
    type: 'string',
    choices: futuresMarginFormats,
    default: 'table'
  }
});

export const futuresMarginCommand = sdkCommand<FuturesMarginSdk>().define(
  {
    path: ['instrument', 'future', 'margin'],
    options: futuresMarginOptionsSchema,
    prepare({ options }) {
      return createFuturesMarginRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getFuturesMargin(request);

      return formatFuturesMargin(response, format);
    }
  }
);

export function createFuturesMarginRequest(
  options: FuturesMarginRequestOptions
): GetFuturesMarginRequest {
  const instrumentId = resolveInstrumentIdOption(options);

  return GetFuturesMarginRequest.create({
    instrumentId
  });
}
