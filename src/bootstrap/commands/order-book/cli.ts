/**
 * Модуль CLI-команды `market order-book`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { GetOrderBookRequest, type GetOrderBookResponse } from '../../../generated/marketdata';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { positiveInt32Option, withSdkOptions } from '../../args/command-options';
import { formatOrderBook, orderBookFormats } from './reporter';

type OrderBookSdk = {
  marketData: {
    getOrderBook(request: GetOrderBookRequest): Promise<GetOrderBookResponse>;
  };
  close(): void;
};

type OrderBookOptions = InferOptions<typeof orderBookOptionsSchema>;
type OrderBookRequestOptions = CommandRequestOptions<OrderBookOptions, 'instrument-id' | 'depth'>;

const orderBookOptionsSchema = withSdkOptions({
  'instrument-id': {
    type: 'string',
    required: true
  },
  depth: {
    ...positiveInt32Option,
    required: true
  },
  format: {
    type: 'string',
    choices: orderBookFormats,
    default: 'table'
  }
});

export const orderBookCommand = sdkCommand<OrderBookSdk>().define(
  {
    path: ['market', 'order-book'],
    options: orderBookOptionsSchema,
    prepare({ options }) {
      return createOrderBookRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.marketData.getOrderBook(request);

      return formatOrderBook(response, format);
    }
  }
);

export function createOrderBookRequest(options: OrderBookRequestOptions): GetOrderBookRequest {
  return GetOrderBookRequest.create({
    instrumentId: options['instrument-id'],
    depth: options.depth
  });
}
