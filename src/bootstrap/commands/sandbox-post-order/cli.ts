/**
 * Модуль CLI-команды `sandbox order place`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PostOrderRequest, PostOrderResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { postOrderOptionsSchema } from '../post-order/options';
import { createPostOrderRequest } from '../post-order/request.mapper';
import { formatPostOrder } from '../post-order/reporter';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';

type SandboxPostOrderSdk = {
  sandbox: {
    postSandboxOrder(request: PostOrderRequest): Promise<PostOrderResponse>;
  };
};

export const sandboxPostOrderCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'place'],
    options: postOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createPostOrderRequest(options);
    }
  },
  async (sdk: SandboxPostOrderSdk, request, { format }) => {
    const response = await sdk.sandbox.postSandboxOrder(request);

    return formatPostOrder(response, format);
  }
);
