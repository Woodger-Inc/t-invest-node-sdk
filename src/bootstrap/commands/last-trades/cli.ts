/**
 * Модуль CLI-команды `market trades`.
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
  GetLastTradesRequest,
  TradeSourceType,
  type GetLastTradesResponse
} from '../../../generated/marketdata';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import { formatLastTrades, lastTradesFormats } from './reporter';

type LastTradesSdk = {
  marketData: {
    getLastTrades(request: GetLastTradesRequest): Promise<GetLastTradesResponse>;
  };
  close(): void;
};

type LastTradesOptions = InferOptions<typeof lastTradesOptionsSchema>;
type LastTradesRequestOptions = CommandRequestOptions<
  LastTradesOptions,
  'instrument-id' | 'from' | 'to'
>;

const lastTradesOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  from: {
    type: 'string',
    required: true
  },
  to: {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: lastTradesFormats,
    default: 'table'
  }
});

export const lastTradesCommand = sdkCommand<LastTradesSdk>().define(
  {
    path: ['market', 'trades'],
    options: lastTradesOptionsSchema,
    prepare({ options }) {
      return createLastTradesRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getLastTrades(request);

      return formatLastTrades(response.trades, format);
    }
  }
);

export function createLastTradesRequest(options: LastTradesRequestOptions): GetLastTradesRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  return GetLastTradesRequest.create({
    instrumentId: options['instrument-id'],
    from,
    to,
    tradeSource: TradeSourceType.TRADE_SOURCE_UNSPECIFIED
  });
}
