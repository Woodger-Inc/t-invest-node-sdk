/**
 * Модуль хранит request mapping, общий для production и Sandbox order state.
 *
 * Здесь допустимы generated defaults и преобразование typed command options.
 * Здесь не должно быть command schema, SDK calls или rendering.
 */

import { PriceType } from '../../../generated/common';
import type { GetOrderStateRequest } from '../../../generated/orders';
import { parseDateTimeOption } from '../../args/command-options';

interface OrderStateRequestOptions {
  readonly 'account-id': string;
  readonly 'order-id': string;
  readonly 'order-date'?: string | undefined;
}

export function createOrderStateRequest(options: OrderStateRequestOptions): GetOrderStateRequest {
  const request: GetOrderStateRequest = {
    accountId: options['account-id'],
    orderId: options['order-id'],
    priceType: PriceType.PRICE_TYPE_UNSPECIFIED
  };

  const orderDate = options['order-date'];

  if (orderDate !== undefined) {
    request.orderDate = parseDateTimeOption(orderDate, 'order-date');
  }

  return request;
}
