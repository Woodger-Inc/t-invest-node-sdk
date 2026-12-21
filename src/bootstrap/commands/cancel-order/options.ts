import { withSdkOptions } from '../../args/command-options';
import { sideEffectConfirmationOptionsSchema } from '../../args/confirmation-options';
import { cancelOrderFormats } from './reporter';

export const cancelOrderOptionsSchema = withSdkOptions({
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
});
