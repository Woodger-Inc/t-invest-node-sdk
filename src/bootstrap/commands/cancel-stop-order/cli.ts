/**
 * Модуль CLI-команды `stop-order cancel`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  CancelStopOrderRequest,
  CancelStopOrderResponse
} from '../../../generated/stoporders';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import { cancelStopOrderFormats, formatCancelStopOrder } from './reporter';

type CancelStopOrderSdk = {
  stopOrders: {
    cancelStopOrder(request: CancelStopOrderRequest): Promise<CancelStopOrderResponse>;
  };
  close(): void;
};

type CancelStopOrderOptions = InferOptions<typeof cancelStopOrderOptionsSchema>;
type CancelStopOrderRequestOptions = CommandRequestOptions<
  CancelStopOrderOptions,
  'account-id' | 'stop-order-id'
>;

const cancelStopOrderOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  'stop-order-id': {
    type: 'string',
    required: true
  },
  ...sideEffectConfirmationOptionsSchema,
  format: {
    type: 'string',
    choices: cancelStopOrderFormats,
    default: 'table'
  }
});

export const cancelStopOrderCommand = sdkCommand<CancelStopOrderSdk>().define(
  {
    path: ['stop-order', 'cancel'],
    options: cancelStopOrderOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createCancelStopOrderRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.stopOrders.cancelStopOrder(request);

      return formatCancelStopOrder(response, format);
    }
  }
);

export function createCancelStopOrderRequest(
  options: CancelStopOrderRequestOptions
): CancelStopOrderRequest {
  return {
    accountId: options['account-id'],
    stopOrderId: options['stop-order-id']
  };
}
