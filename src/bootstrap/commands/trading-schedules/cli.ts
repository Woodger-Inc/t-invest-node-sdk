/**
 * Модуль CLI-команды `instrument schedules`.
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
  TradingSchedulesRequest,
  TradingSchedulesResponse
} from '../../../generated/instruments';
import { CliUsageError, type InferOptions } from 'icore';
import { defineSdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import { formatTradingSchedules, tradingSchedulesFormats } from './reporter';

type TradingSchedulesSdk = {
  instruments: {
    tradingSchedules(request: TradingSchedulesRequest): Promise<TradingSchedulesResponse>;
  };
};

type TradingSchedulesOptions = InferOptions<typeof tradingSchedulesOptionsSchema>;
type TradingSchedulesRequestOptions = CommandRequestOptions<
  TradingSchedulesOptions,
  'from' | 'to' | 'exchange'
>;

const tradingSchedulesOptionsSchema = withSdkOptions({
  exchange: {
    type: 'string'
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
    choices: tradingSchedulesFormats,
    default: 'table'
  }
});

export const tradingSchedulesCommand = defineSdkCommand(
  {
    path: ['instrument', 'schedules'],
    options: tradingSchedulesOptionsSchema,
    prepare({ options }) {
      return createTradingSchedulesRequest(options);
    }
  },
  async (sdk: TradingSchedulesSdk, request, { format }) => {
    const response = await sdk.instruments.tradingSchedules(request);

    return formatTradingSchedules(response.exchanges, format);
  }
);

export function createTradingSchedulesRequest(
  options: TradingSchedulesRequestOptions
): TradingSchedulesRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  return {
    exchange: options.exchange ?? '',
    from,
    to
  };
}
