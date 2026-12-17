/**
 * Модуль CLI-команды `market status`.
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
  GetTradingStatusRequest,
  type GetTradingStatusResponse
} from '../../../generated/marketdata';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { formatTradingStatus, tradingStatusFormats } from './reporter';

type TradingStatusSdk = {
  marketData: {
    getTradingStatus(request: GetTradingStatusRequest): Promise<GetTradingStatusResponse>;
  };
  close(): void;
};

type TradingStatusOptions = InferOptions<typeof tradingStatusOptionsSchema>;
type TradingStatusRequestOptions = CommandRequestOptions<TradingStatusOptions, 'instrument-id'>;

const tradingStatusOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: tradingStatusFormats,
    default: 'table'
  }
});

export const tradingStatusCommand = sdkCommand<TradingStatusSdk>().define(
  {
    path: ['market', 'status'],
    options: tradingStatusOptionsSchema,
    prepare({ options }) {
      return createTradingStatusRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getTradingStatus(request);

      return formatTradingStatus(response, format);
    }
  }
);

export function createTradingStatusRequest(
  options: TradingStatusRequestOptions
): GetTradingStatusRequest {
  return GetTradingStatusRequest.create({
    instrumentId: options['instrument-id']
  });
}
