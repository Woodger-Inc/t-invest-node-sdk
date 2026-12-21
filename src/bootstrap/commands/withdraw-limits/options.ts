import { withSdkOptions } from '../../args/command-options';
import { withdrawLimitsFormats } from './reporter';

export const withdrawLimitsOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: withdrawLimitsFormats,
    default: 'table'
  }
});
