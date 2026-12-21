import { withSdkOptions } from '../../args/command-options';
import { accountsFormats } from './reporter';

export const accountsOptionsSchema = withSdkOptions({
  format: {
    type: 'string',
    choices: accountsFormats,
    default: 'table'
  }
});
