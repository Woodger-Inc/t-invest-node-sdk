import { withSdkOptions } from '../../args/command-options';
import { ordersFormats } from './reporter';

export const ordersOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: ordersFormats,
    default: 'table'
  }
});
