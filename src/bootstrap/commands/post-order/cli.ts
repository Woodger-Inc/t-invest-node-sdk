/**
 * Модуль CLI-команды `order place`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type PostOrderRequest, type PostOrderResponse } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { postOrderOptionsSchema } from './options';
import { assertSideEffectConfirmed } from '../../args/confirmation-options';
import { formatPostOrder } from './reporter';
import { createPostOrderRequest } from './request.mapper';

type PostOrderSdk = {
  orders: {
    postOrder(request: PostOrderRequest): Promise<PostOrderResponse>;
  };
};

export const postOrderCommand = defineSdkCommand(
  {
    path: ['order', 'place'],
    options: postOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createPostOrderRequest(options);
    }
  },
  async (sdk: PostOrderSdk, request, { format }) => {
    const response = await sdk.orders.postOrder(request);

    return formatPostOrder(response, format);
  }
);
