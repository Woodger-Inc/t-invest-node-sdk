/**
 * Модуль CLI-команды `order replace`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type PostOrderResponse, type ReplaceOrderRequest } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { replaceOrderOptionsSchema } from './options';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';
import { formatReplaceOrder } from './reporter';
import { createReplaceOrderRequest } from './request.mapper';

type ReplaceOrderSdk = {
  orders: {
    replaceOrder(request: ReplaceOrderRequest): Promise<PostOrderResponse>;
  };
};

export const replaceOrderCommand = defineSdkCommand(
  {
    path: ['order', 'replace'],
    options: replaceOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createReplaceOrderRequest(options);
    }
  },
  async (sdk: ReplaceOrderSdk, request, { format }) => {
    const response = await sdk.orders.replaceOrder(request);

    return formatReplaceOrder(response, format);
  }
);
