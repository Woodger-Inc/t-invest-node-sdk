/**
 * Модуль CLI-команды `sandbox account list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetAccountsRequest, GetAccountsResponse } from '../../../generated/users';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { accountsFormats, formatAccounts } from '../accounts/reporter';

type SandboxAccountsSdk = {
  sandbox: {
    getSandboxAccounts(request: GetAccountsRequest): Promise<GetAccountsResponse>;
  };
  close(): void;
};

export const sandboxAccountsCommand = sdkCommand<SandboxAccountsSdk>().define(
  {
    path: ['sandbox', 'account', 'list'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: accountsFormats,
        default: 'table'
      }
    }),
    prepare() {
      return {};
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.getSandboxAccounts(request);

      return formatAccounts(response.accounts, format);
    }
  }
);
