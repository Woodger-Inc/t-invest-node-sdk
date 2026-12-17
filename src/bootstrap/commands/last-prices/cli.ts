/**
 * Модуль CLI-команды `market last-prices`.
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
  GetLastPricesRequest,
  type GetLastPricesResponse,
  LastPriceType
} from '../../../generated/marketdata';
import type { InferOptions } from 'icore';
import { defineSdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseCommaSeparatedStringListOption, withSdkOptions } from '../../args/command-options';
import { formatLastPrices, lastPricesFormats } from './reporter';

type LastPricesSdk = {
  marketData: {
    getLastPrices(request: GetLastPricesRequest): Promise<GetLastPricesResponse>;
  };
};

type LastPricesOptions = InferOptions<typeof lastPricesOptionsSchema>;
type LastPricesRequestOptions = CommandRequestOptions<LastPricesOptions, 'instrument-id'>;

const lastPricesOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: lastPricesFormats,
    default: 'table'
  }
});

export const lastPricesCommand = defineSdkCommand(
  {
    path: ['market', 'last-prices'],
    options: lastPricesOptionsSchema,
    prepare({ options }) {
      return createLastPricesRequest(options);
    }
  },
  async (sdk: LastPricesSdk, request, { format }) => {
    const response = await sdk.marketData.getLastPrices(request);

    return formatLastPrices(response.lastPrices, format);
  }
);

export function createLastPricesRequest(options: LastPricesRequestOptions): GetLastPricesRequest {
  return GetLastPricesRequest.create({
    instrumentId: parseCommaSeparatedStringListOption(
      options['instrument-id'],
      'instrument-id'
    ),
    lastPriceType: LastPriceType.LAST_PRICE_UNSPECIFIED
  });
}
