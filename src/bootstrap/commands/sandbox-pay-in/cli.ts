/**
 * Модуль CLI-команды `sandbox pay-in`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { SandboxPayInRequest, SandboxPayInResponse } from '../../../generated/sandbox';
import { CliUsageError, type InferOptions } from 'icore';
import { defineSdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/confirmation-options';
import { parsePositiveQuotationOption } from '../../args/quotation-options';
import { formatSandboxPayIn, sandboxPayInFormats } from './reporter';

type SandboxPayInSdk = {
  sandbox: {
    sandboxPayIn(request: SandboxPayInRequest): Promise<SandboxPayInResponse>;
  };
};

type SandboxPayInOptions = InferOptions<typeof sandboxPayInOptionsSchema>;
type SandboxPayInRequestOptions = CommandRequestOptions<
  SandboxPayInOptions,
  'account-id' | 'amount' | 'currency'
>;

const sandboxPayInCurrencies = ['rub', 'usd'] as const;

const sandboxPayInOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  amount: {
    type: 'string',
    required: true
  },
  currency: {
    type: 'string',
    choices: sandboxPayInCurrencies,
    default: 'rub'
  },
  ...sideEffectConfirmationOptionsSchema,
  format: {
    type: 'string',
    choices: sandboxPayInFormats,
    default: 'table'
  }
});

export const sandboxPayInCommand = defineSdkCommand(
  {
    path: ['sandbox', 'pay-in'],
    options: sandboxPayInOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createSandboxPayInRequest(options);
    }
  },
  async (sdk: SandboxPayInSdk, request, { format }) => {
    const response = await sdk.sandbox.sandboxPayIn(request);

    return formatSandboxPayIn(response, format);
  }
);

export function createSandboxPayInRequest(
  options: SandboxPayInRequestOptions
): SandboxPayInRequest {
  if (options.currency === 'usd') {
    throw new CliUsageError("Unsupported '--currency=usd' for sandbox-pay-in");
  }

  const amount = parsePositiveQuotationOption(options.amount, 'amount');

  return {
    accountId: options['account-id'],
    amount: {
      units: amount.units,
      nano: amount.nano,
      currency: options.currency
    }
  };
}
