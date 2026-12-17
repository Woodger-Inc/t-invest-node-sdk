/**
 * Собирает запрос списка активных заявок по идентификатору счёта из CLI.
 * Выбор между сервисами заявок и песочницы остаётся за командой.
 */

import type { GetOrdersRequest } from '../../../generated/orders';

interface OrdersRequestOptions {
  readonly 'account-id': string;
}

export function createOrdersRequest(options: OrdersRequestOptions): GetOrdersRequest {
  return {
    accountId: options['account-id']
  };
}
