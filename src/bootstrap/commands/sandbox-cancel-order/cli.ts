/**
 * Модуль CLI-команды `sandbox order cancel`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { CancelOrderRequest, CancelOrderResponse } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createCancelOrderRequest } from '../cancel-order/request.mapper';
import { cancelOrderFormats, formatCancelOrder } from '../cancel-order/reporter';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';

type SandboxCancelOrderSdk = {
  sandbox: {
    cancelSandboxOrder(request: CancelOrderRequest): Promise<CancelOrderResponse>;
  };
  close(): void;
};

export const sandboxCancelOrderCommand = sdkCommand<SandboxCancelOrderSdk>().define(
  {
    path: ['sandbox', 'order', 'cancel'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      'order-id': {
        type: 'string',
        required: true
      },
      ...sideEffectConfirmationOptionsSchema,
      format: {
        type: 'string',
        choices: cancelOrderFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createCancelOrderRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.cancelSandboxOrder(request);

      return formatCancelOrder(response, format);
    }
  }
);
