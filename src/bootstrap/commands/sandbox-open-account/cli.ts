/**
 * Модуль CLI-команды `sandbox account open`.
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
  OpenSandboxAccountRequest,
  OpenSandboxAccountResponse
} from '../../../generated/sandbox';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import { formatOpenSandboxAccount, openSandboxAccountFormats } from './reporter';

type SandboxOpenAccountSdk = {
  sandbox: {
    openSandboxAccount(request: OpenSandboxAccountRequest): Promise<OpenSandboxAccountResponse>;
  };
  close(): void;
};

export const sandboxOpenAccountCommand = sdkCommand<SandboxOpenAccountSdk>().define(
  {
    path: ['sandbox', 'account', 'open'],
    options: withSdkOptions({
      ...sideEffectConfirmationOptionsSchema,
      format: {
        type: 'string',
        choices: openSandboxAccountFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return {};
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.openSandboxAccount(request);

      return formatOpenSandboxAccount(response, format);
    }
  }
);
