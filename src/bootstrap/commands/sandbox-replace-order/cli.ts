/**
 * Модуль CLI-команды `sandbox order replace`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PostOrderResponse, ReplaceOrderRequest } from '../../../generated/orders';
import { defineSdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { createReplaceOrderRequest } from '../replace-order/request.mapper';
import { formatReplaceOrder, replaceOrderFormats } from '../replace-order/reporter';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/confirmation-options';

type SandboxReplaceOrderSdk = {
  sandbox: {
    replaceSandboxOrder(request: ReplaceOrderRequest): Promise<PostOrderResponse>;
  };
};

export const sandboxReplaceOrderCommand = defineSdkCommand(
  {
    path: ['sandbox', 'order', 'replace'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      'order-id': {
        type: 'string',
        required: true
      },
      'idempotency-key': {
        type: 'string',
        required: true
      },
      quantity: {
        ...positiveSafeIntegerOption,
        required: true
      },
      price: {
        type: 'string',
        required: true
      },
      'price-type': {
        type: 'string',
        choices: ['point', 'currency'],
        required: true
      },
      ...sideEffectConfirmationOptionsSchema,
      format: {
        type: 'string',
        choices: replaceOrderFormats,
        default: 'table'
      }
    }),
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
