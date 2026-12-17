/**
 * Модуль CLI-команды `sandbox order list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrdersRequest, GetOrdersResponse } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createOrdersRequest } from '../orders/request.mapper';
import { formatOrders, ordersFormats } from '../orders/reporter';

type SandboxOrdersSdk = {
  sandbox: {
    getSandboxOrders(request: GetOrdersRequest): Promise<GetOrdersResponse>;
  };
  close(): void;
};

export const sandboxOrdersCommand = sdkCommand<SandboxOrdersSdk>().define(
  {
    path: ['sandbox', 'order', 'list'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      format: {
        type: 'string',
        choices: ordersFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createOrdersRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.getSandboxOrders(request);

      return formatOrders(response, format);
    }
  }
);
