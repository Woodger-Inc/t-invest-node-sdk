/**
 * Модуль CLI-команды `order list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrdersRequest, GetOrdersResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { ordersOptionsSchema } from './options';
import { formatOrders } from './reporter';
import { createOrdersRequest } from './request.mapper';

type OrdersSdk = {
  orders: {
    getOrders(request: GetOrdersRequest): Promise<GetOrdersResponse>;
  };
};

export const ordersCommand = defineSdkCommand(
  {
    path: ['order', 'list'],
    options: ordersOptionsSchema,
    prepare({ options }) {
      return createOrdersRequest(options);
    }
  },
  async (sdk: OrdersSdk, request, { format }) => {
    const response = await sdk.orders.getOrders(request);

    return formatOrders(response, format);
  }
);
