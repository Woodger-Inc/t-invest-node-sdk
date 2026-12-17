/**
 * Модуль CLI-команды `order place`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type PostOrderRequest, type PostOrderResponse } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import { formatPostOrder, postOrderFormats } from './reporter';
import { createPostOrderRequest } from './request.mapper';

type PostOrderSdk = {
  orders: {
    postOrder(request: PostOrderRequest): Promise<PostOrderResponse>;
  };
  close(): void;
};

const postOrderDirectionNames = ['buy', 'sell'] as const;
const postOrderTypeNames = ['limit', 'market', 'bestprice'] as const;

export const postOrderCommand = sdkCommand<PostOrderSdk>().define(
  {
    path: ['order', 'place'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      'instrument-id': {
        type: 'string',
        required: true
      },
      quantity: {
        ...positiveSafeIntegerOption,
        required: true
      },
      price: {
        type: 'string'
      },
      direction: {
        type: 'string',
        choices: postOrderDirectionNames,
        required: true
      },
      'order-type': {
        type: 'string',
        choices: postOrderTypeNames,
        required: true
      },
      'order-id': {
        type: 'string',
        required: true
      },
      ...sideEffectConfirmationOptionsSchema,
      format: {
        type: 'string',
        choices: postOrderFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createPostOrderRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.orders.postOrder(request);

      return formatPostOrder(response, format);
    }
  }
);
