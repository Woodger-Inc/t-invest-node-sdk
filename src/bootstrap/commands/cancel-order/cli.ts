/**
 * Модуль CLI-команды `order cancel`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { CancelOrderRequest, CancelOrderResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { cancelOrderOptionsSchema } from './options';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';
import { formatCancelOrder } from './reporter';
import { createCancelOrderRequest } from './request.mapper';

type CancelOrderSdk = {
  orders: {
    cancelOrder(request: CancelOrderRequest): Promise<CancelOrderResponse>;
  };
};

export const cancelOrderCommand = defineSdkCommand(
  {
    path: ['order', 'cancel'],
    options: cancelOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createCancelOrderRequest(options);
    }
  },
  async (sdk: CancelOrderSdk, request, { format }) => {
    const response = await sdk.orders.cancelOrder(request);

    return formatCancelOrder(response, format);
  }
);
