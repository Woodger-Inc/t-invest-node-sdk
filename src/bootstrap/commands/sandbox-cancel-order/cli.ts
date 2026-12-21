/**
 * Модуль CLI-команды `sandbox order cancel`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { CancelOrderRequest, CancelOrderResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { cancelOrderOptionsSchema } from '../cancel-order/options';
import { createCancelOrderRequest } from '../cancel-order/request.mapper';
import { formatCancelOrder } from '../cancel-order/reporter';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';

type SandboxCancelOrderSdk = {
  sandbox: {
    cancelSandboxOrder(request: CancelOrderRequest): Promise<CancelOrderResponse>;
  };
};

export const sandboxCancelOrderCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'cancel'],
    options: cancelOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createCancelOrderRequest(options);
    }
  },
  async (sdk: SandboxCancelOrderSdk, request, { format }) => {
    const response = await sdk.sandbox.cancelSandboxOrder(request);

    return formatCancelOrder(response, format);
  }
);
