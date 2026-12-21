import { withSdkOptions } from '../../args/command-options';
import { operationsByCursorFormats } from './reporter';

const operationStateNames = [
  'unspecified',
  'executed',
  'canceled',
  'progress'
] as const;

export const operationsByCursorOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  'instrument-id': {
    type: 'string'
  },
  from: {
    type: 'string'
  },
  to: {
    type: 'string'
  },
  cursor: {
    type: 'string'
  },
  limit: {
    type: 'string'
  },
  'operation-type': {
    type: 'string'
  },
  state: {
    type: 'string',
    choices: operationStateNames,
    default: 'unspecified'
  },
  'without-commissions': {
    type: 'boolean',
    default: false
  },
  'without-trades': {
    type: 'boolean',
    default: false
  },
  'without-overnights': {
    type: 'boolean',
    default: false
  },
  format: {
    type: 'string',
    choices: operationsByCursorFormats,
    default: 'table'
  }
});
