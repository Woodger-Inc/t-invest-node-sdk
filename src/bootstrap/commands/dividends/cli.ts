/**
 * Модуль CLI-команды `instrument dividends`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { GetDividendsRequest, type GetDividendsResponse } from '../../../generated/instruments';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import {
  instrumentIdWithDeprecatedFigiOptionsSchema,
  resolveInstrumentIdOption
} from '../../args/instrument-id-options';
import { dividendsFormats, formatDividends } from './reporter';

type DividendsSdk = {
  instruments: {
    getDividends(request: GetDividendsRequest): Promise<GetDividendsResponse>;
  };
  close(): void;
};

type DividendsOptions = InferOptions<typeof dividendsOptionsSchema>;
type DividendsRequestOptions = CommandRequestOptions<
  DividendsOptions,
  'from' | 'to' | 'instrument-id' | 'figi'
>;

const dividendsOptionsSchema = withSdkOptions({
  ...instrumentIdWithDeprecatedFigiOptionsSchema,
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
    choices: dividendsFormats,
    default: 'table'
  }
});

export const dividendsCommand = sdkCommand<DividendsSdk>().define(
  {
    path: ['instrument', 'dividends'],
    options: dividendsOptionsSchema,
    prepare({ options }) {
      return createDividendsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getDividends(request);

      return formatDividends(response.dividends, format);
    }
  }
);

export function createDividendsRequest(options: DividendsRequestOptions): GetDividendsRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  const instrumentId = resolveInstrumentIdOption(options);

  return GetDividendsRequest.create({
    instrumentId,
    from,
    to
  });
}
