import { withSdkOptions } from '../../args/command-options';
import { positionsFormats } from './reporter';

export const positionsOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: positionsFormats,
    default: 'table'
  }
});
