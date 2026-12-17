/**
 * Модуль CLI-команды `order list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrdersRequest, GetOrdersResponse } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatOrders, ordersFormats } from './reporter';
import { createOrdersRequest } from './request.mapper';

type OrdersSdk = {
  orders: {
    getOrders(request: GetOrdersRequest): Promise<GetOrdersResponse>;
  };
  close(): void;
};

export const ordersCommand = sdkCommand<OrdersSdk>().define(
  {
    path: ['order', 'list'],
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
      const response = await sdk.orders.getOrders(request);

      return formatOrders(response, format);
    }
  }
);
