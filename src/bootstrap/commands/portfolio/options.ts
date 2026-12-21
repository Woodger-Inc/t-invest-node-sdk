import { withSdkOptions } from '../../args/command-options';
import { portfolioFormats } from './reporter';

const portfolioCurrencyNames = ['rub', 'usd', 'eur'] as const;

export const portfolioOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  currency: {
    type: 'string',
    choices: portfolioCurrencyNames,
    default: 'rub'
  },
  format: {
    type: 'string',
    choices: portfolioFormats,
    default: 'table'
  }
});
