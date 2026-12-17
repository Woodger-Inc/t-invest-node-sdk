/**
 * Модуль CLI-команды `order replace`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type PostOrderResponse, type ReplaceOrderRequest } from '../../../generated/orders';
import { sdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import { formatReplaceOrder, replaceOrderFormats } from './reporter';
import { createReplaceOrderRequest } from './request.mapper';

type ReplaceOrderSdk = {
  orders: {
    replaceOrder(request: ReplaceOrderRequest): Promise<PostOrderResponse>;
  };
  close(): void;
};

const replaceOrderPriceTypeNames = ['point', 'currency'] as const;

export const replaceOrderCommand = sdkCommand<ReplaceOrderSdk>().define(
  {
    path: ['order', 'replace'],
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
        choices: replaceOrderPriceTypeNames,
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
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.orders.replaceOrder(request);

      return formatReplaceOrder(response, format);
    }
  }
);
