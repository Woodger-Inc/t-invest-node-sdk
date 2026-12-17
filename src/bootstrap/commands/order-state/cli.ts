/**
 * Модуль CLI-команды `order show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetOrderStateRequest, OrderState } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatOrderState, orderStateFormats } from './reporter';
import { createOrderStateRequest } from './request.mapper';

type OrderStateSdk = {
  orders: {
    getOrderState(request: GetOrderStateRequest): Promise<OrderState>;
  };
  close(): void;
};

export const orderStateCommand = sdkCommand<OrderStateSdk>().define(
  {
    path: ['order', 'show'],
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
      const response = await sdk.orders.getOrderState(request);

      return formatOrderState(response, format);
    }
  }
);
