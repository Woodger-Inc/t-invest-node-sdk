/**
 * Модуль CLI-команды `market statuses`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  GetTradingStatusesRequest,
  GetTradingStatusesResponse
} from '../../../generated/marketdata';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseCommaSeparatedStringListOption, withSdkOptions } from '../../args/command-options';
import { formatTradingStatuses, tradingStatusesFormats } from './reporter';

type TradingStatusesSdk = {
  marketData: {
    getTradingStatuses(request: GetTradingStatusesRequest): Promise<GetTradingStatusesResponse>;
  };
  close(): void;
};

type TradingStatusesOptions = InferOptions<typeof tradingStatusesOptionsSchema>;
type TradingStatusesRequestOptions = CommandRequestOptions<TradingStatusesOptions, 'instrument-id'>;

const tradingStatusesOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: tradingStatusesFormats,
    default: 'table'
  }
});

export const tradingStatusesCommand = sdkCommand<TradingStatusesSdk>().define(
  {
    path: ['market', 'statuses'],
    options: tradingStatusesOptionsSchema,
    prepare({ options }) {
      return createTradingStatusesRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getTradingStatuses(request);

      return formatTradingStatuses(response, format);
    }
  }
);

export function createTradingStatusesRequest(
  options: TradingStatusesRequestOptions
): GetTradingStatusesRequest {
  return {
    instrumentId: parseCommaSeparatedStringListOption(
      options['instrument-id'],
      'instrument-id'
    )
  };
}
