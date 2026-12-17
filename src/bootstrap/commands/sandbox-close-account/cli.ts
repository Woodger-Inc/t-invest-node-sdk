/**
 * Модуль CLI-команды `sandbox account close`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  CloseSandboxAccountRequest,
  CloseSandboxAccountResponse
} from '../../../generated/sandbox';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import { closeSandboxAccountFormats, formatCloseSandboxAccount } from './reporter';

type SandboxCloseAccountSdk = {
  sandbox: {
    closeSandboxAccount(request: CloseSandboxAccountRequest): Promise<CloseSandboxAccountResponse>;
  };
  close(): void;
};

type SandboxCloseAccountOptions = InferOptions<typeof sandboxCloseAccountOptionsSchema>;
type SandboxCloseAccountRequestOptions = CommandRequestOptions<
  SandboxCloseAccountOptions,
  'account-id'
>;

const sandboxCloseAccountOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  ...sideEffectConfirmationOptionsSchema,
  format: {
    type: 'string',
    choices: closeSandboxAccountFormats,
    default: 'table'
  }
});

export const sandboxCloseAccountCommand = sdkCommand<SandboxCloseAccountSdk>().define(
  {
    path: ['sandbox', 'account', 'close'],
    options: sandboxCloseAccountOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createSandboxCloseAccountRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      await sdk.sandbox.closeSandboxAccount(request);

      return formatCloseSandboxAccount(request.accountId, format);
    }
  }
);

export function createSandboxCloseAccountRequest(
  options: SandboxCloseAccountRequestOptions
): CloseSandboxAccountRequest {
  return {
    accountId: options['account-id']
  };
}
