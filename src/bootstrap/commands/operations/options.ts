import { withSdkOptions } from '../../args/command-options';
import { instrumentIdWithDeprecatedFigiOptionsSchema } from '../../args/instrument-id-options';
import { operationsFormats } from './reporter';

const operationStateNames = [
  'unspecified',
  'executed',
  'canceled',
  'progress'
] as const;

export const operationsOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  from: {
    type: 'string',
    required: true
  },
  to: {
    type: 'string',
    required: true
  },
  ...instrumentIdWithDeprecatedFigiOptionsSchema,
  state: {
    type: 'string',
    choices: operationStateNames,
    default: 'unspecified'
  },
  format: {
    type: 'string',
    choices: operationsFormats,
    default: 'table'
  }
});
