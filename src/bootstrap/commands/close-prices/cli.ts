/**
 * Модуль CLI-команды `market close-prices`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetClosePricesRequest, GetClosePricesResponse } from '../../../generated/marketdata';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseCommaSeparatedStringListOption, withSdkOptions } from '../../args/command-options';
import { closePricesFormats, formatClosePrices } from './reporter';

type ClosePricesSdk = {
  marketData: {
    getClosePrices(request: GetClosePricesRequest): Promise<GetClosePricesResponse>;
  };
  close(): void;
};

type ClosePricesOptions = InferOptions<typeof closePricesOptionsSchema>;
type ClosePricesRequestOptions = CommandRequestOptions<ClosePricesOptions, 'instrument-id'>;

const closePricesOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: closePricesFormats,
    default: 'table'
  }
});

export const closePricesCommand = sdkCommand<ClosePricesSdk>().define(
  {
    path: ['market', 'close-prices'],
    options: closePricesOptionsSchema,
    prepare({ options }) {
      return createClosePricesRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getClosePrices(request);

      return formatClosePrices(response.closePrices, format);
    }
  }
);

export function createClosePricesRequest(
  options: ClosePricesRequestOptions
): GetClosePricesRequest {
  return {
    instruments: parseCommaSeparatedStringListOption(
      options['instrument-id'],
      'instrument-id'
    ).map((instrumentId) => ({
      instrumentId
    }))
  };
}
