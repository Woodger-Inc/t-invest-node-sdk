/**
 * Модуль CLI-команды `sandbox order place`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PostOrderRequest, PostOrderResponse } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { createPostOrderRequest } from '../post-order/request.mapper';
import { formatPostOrder, postOrderFormats } from '../post-order/reporter';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';

type SandboxPostOrderSdk = {
  sandbox: {
    postSandboxOrder(request: PostOrderRequest): Promise<PostOrderResponse>;
  };
  close(): void;
};

export const sandboxPostOrderCommand = sdkCommand<SandboxPostOrderSdk>().define(
  {
    path: ['sandbox', 'order', 'place'],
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
        choices: ['buy', 'sell'],
        required: true
      },
      'order-type': {
        type: 'string',
        choices: ['limit', 'market', 'bestprice'],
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
      const response = await sdk.sandbox.postSandboxOrder(request);

      return formatPostOrder(response, format);
    }
  }
);
