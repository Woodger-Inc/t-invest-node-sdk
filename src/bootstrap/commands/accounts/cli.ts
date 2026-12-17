/**
 * Модуль CLI-команды `account list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import type { GetAccountsResponse } from '../../../generated/users';
import { accountsFormats, formatAccounts } from './reporter';

type AccountsSdk = {
  users: {
    getAccounts(request: Record<string, never>): Promise<GetAccountsResponse>;
  };
};

export const accountsCommand = defineSdkCommand(
  {
    path: ['account', 'list'],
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
  async (sdk: AccountsSdk, request, { format }) => {
    const response = await sdk.users.getAccounts(request);

    return formatAccounts(response.accounts, format);
  }
);
