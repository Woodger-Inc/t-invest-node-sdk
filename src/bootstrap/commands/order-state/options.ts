import { withSdkOptions } from '../../args/command-options';
import { orderStateFormats } from './reporter';

export const orderStateOptionsSchema = withSdkOptions({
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
});
