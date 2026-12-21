import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { sideEffectConfirmationOptionsSchema } from '../../args/confirmation-options';
import { postOrderFormats } from './reporter';

const postOrderDirectionNames = ['buy', 'sell'] as const;
const postOrderTypeNames = ['limit', 'market', 'bestprice'] as const;

export const postOrderOptionsSchema = withSdkOptions({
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
    choices: postOrderDirectionNames,
    required: true
  },
  'order-type': {
    type: 'string',
    choices: postOrderTypeNames,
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
});
