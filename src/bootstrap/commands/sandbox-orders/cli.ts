/**
 * Модуль CLI-команды `sandbox order list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrdersRequest, GetOrdersResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { ordersOptionsSchema } from '../orders/options';
import { createOrdersRequest } from '../orders/request.mapper';
import { formatOrders } from '../orders/reporter';

type SandboxOrdersSdk = {
  sandbox: {
    getSandboxOrders(request: GetOrdersRequest): Promise<GetOrdersResponse>;
  };
};

export const sandboxOrdersCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'list'],
    options: ordersOptionsSchema,
    prepare({ options }) {
      return createOrdersRequest(options);
    }
  },
  async (sdk: SandboxOrdersSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxOrders(request);

    return formatOrders(response, format);
  }
);
