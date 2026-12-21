/**
 * Модуль CLI-команды `sandbox order replace`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PostOrderResponse, ReplaceOrderRequest } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { replaceOrderOptionsSchema } from '../replace-order/options';
import { createReplaceOrderRequest } from '../replace-order/request.mapper';
import { formatReplaceOrder } from '../replace-order/reporter';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';

type SandboxReplaceOrderSdk = {
  sandbox: {
    replaceSandboxOrder(request: ReplaceOrderRequest): Promise<PostOrderResponse>;
  };
};

export const sandboxReplaceOrderCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'replace'],
    options: replaceOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createReplaceOrderRequest(options);
    }
  },
  async (sdk: SandboxReplaceOrderSdk, request, { format }) => {
    const response = await sdk.sandbox.replaceSandboxOrder(request);

    return formatReplaceOrder(response, format);
  }
);
