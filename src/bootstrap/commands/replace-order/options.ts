import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { sideEffectConfirmationOptionsSchema } from '../../args/confirmation-options';
import { replaceOrderFormats } from './reporter';

const replaceOrderPriceTypeNames = ['point', 'currency'] as const;

export const replaceOrderOptionsSchema = withSdkOptions({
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
});
