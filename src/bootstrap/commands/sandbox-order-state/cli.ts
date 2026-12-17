/**
 * Модуль CLI-команды `sandbox order show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrderStateRequest, OrderState } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createOrderStateRequest } from '../order-state/request.mapper';
import { formatOrderState, orderStateFormats } from '../order-state/reporter';

type SandboxOrderStateSdk = {
  sandbox: {
    getSandboxOrderState(request: GetOrderStateRequest): Promise<OrderState>;
  };
  close(): void;
};

export const sandboxOrderStateCommand = sdkCommand<SandboxOrderStateSdk>().define(
  {
    path: ['sandbox', 'order', 'show'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      'order-id': {
        type: 'string',
        required: true
      },
      'order-date': {
        type: 'string'
      },
      format: {
        type: 'string',
        choices: orderStateFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createOrderStateRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.getSandboxOrderState(request);

      return formatOrderState(response, format);
    }
  }
);
