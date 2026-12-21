/**
 * Модуль CLI-команды `sandbox order show`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrderStateRequest, OrderState } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { orderStateOptionsSchema } from '../order-state/options';
import { createOrderStateRequest } from '../order-state/request.mapper';
import { formatOrderState } from '../order-state/reporter';

type SandboxOrderStateSdk = {
  sandbox: {
    getSandboxOrderState(request: GetOrderStateRequest): Promise<OrderState>;
  };
};

export const sandboxOrderStateCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'show'],
    options: orderStateOptionsSchema,
    prepare({ options }) {
      return createOrderStateRequest(options);
    }
  },
  async (sdk: SandboxOrderStateSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxOrderState(request);

    return formatOrderState(response, format);
  }
);
