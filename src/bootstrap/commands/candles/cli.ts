/**
 * Модуль CLI-команды `market candles`.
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
  CandleInterval,
  GetCandlesRequest,
  type GetCandlesResponse
} from '../../../generated/marketdata';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import { candlesFormats, formatCandles } from './reporter';

type CandlesSdk = {
  marketData: {
    getCandles(request: GetCandlesRequest): Promise<GetCandlesResponse>;
  };
  close(): void;
};

type CandleIntervalName = keyof typeof candleIntervals;

type CandlesOptions = InferOptions<typeof candlesOptionsSchema>;
type CandlesRequestOptions = CommandRequestOptions<
  CandlesOptions,
  | 'instrument-id'
  | 'from'
  | 'to'
  | 'interval'
>;

const candleIntervals = {
  '1min': CandleInterval.CANDLE_INTERVAL_1_MIN,
  '2min': CandleInterval.CANDLE_INTERVAL_2_MIN,
  '3min': CandleInterval.CANDLE_INTERVAL_3_MIN,
  '5min': CandleInterval.CANDLE_INTERVAL_5_MIN,
  '10min': CandleInterval.CANDLE_INTERVAL_10_MIN,
  '15min': CandleInterval.CANDLE_INTERVAL_15_MIN,
  '30min': CandleInterval.CANDLE_INTERVAL_30_MIN,
  hour: CandleInterval.CANDLE_INTERVAL_HOUR,
  '1hour': CandleInterval.CANDLE_INTERVAL_HOUR,
  '2hour': CandleInterval.CANDLE_INTERVAL_2_HOUR,
  '4hour': CandleInterval.CANDLE_INTERVAL_4_HOUR,
  day: CandleInterval.CANDLE_INTERVAL_DAY,
  week: CandleInterval.CANDLE_INTERVAL_WEEK,
  month: CandleInterval.CANDLE_INTERVAL_MONTH
} as const;

const candleIntervalNames = Object.keys(candleIntervals) as Array<
  keyof typeof candleIntervals
>;

const candlesOptionsSchema = withSdkOptions({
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
  interval: {
    type: 'string',
    choices: candleIntervalNames,
    required: true
  },
  format: {
    type: 'string',
    choices: candlesFormats,
    default: 'json'
  }
});

export const candlesCommand = sdkCommand<CandlesSdk>().define(
  {
    path: ['market', 'candles'],
    options: candlesOptionsSchema,
    prepare({ options }) {
      return createCandlesRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getCandles(request);

      return formatCandles(response.candles, format);
    }
  }
);

export function createCandlesRequest(options: CandlesRequestOptions): GetCandlesRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  return GetCandlesRequest.create({
    instrumentId: options['instrument-id'],
    from,
    to,
    interval: candleIntervals[options.interval as CandleIntervalName]
  });
}
