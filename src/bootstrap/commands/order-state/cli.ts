/**
 * Модуль CLI-команды `order show`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrderStateRequest, OrderState } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { orderStateOptionsSchema } from './options';
import { formatOrderState } from './reporter';
import { createOrderStateRequest } from './request.mapper';

type OrderStateSdk = {
  orders: {
    getOrderState(request: GetOrderStateRequest): Promise<OrderState>;
  };
};

export const orderStateCommand = defineSdkCommand(
  {
    path: ['order', 'show'],
    options: orderStateOptionsSchema,
    prepare({ options }) {
      return createOrderStateRequest(options);
    }
  },
  async (sdk: OrderStateSdk, request, { format }) => {
    const response = await sdk.orders.getOrderState(request);

    return formatOrderState(response, format);
  }
);
