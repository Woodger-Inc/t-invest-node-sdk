/**
 * Модуль CLI-команды `account list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { defineSdkCommand } from '../../cli/contract';
import { accountsOptionsSchema } from './options';
import type { GetAccountsResponse } from '../../../generated/users';
import { formatAccounts } from './reporter';

type AccountsSdk = {
  users: {
    getAccounts(request: Record<string, never>): Promise<GetAccountsResponse>;
  };
};

export const accountsCommand = defineSdkCommand(
  {
    path: ['account', 'list'],
    options: accountsOptionsSchema,
    prepare() {
      return {};
    }
  },
  async (sdk: AccountsSdk, request, { format }) => {
    const response = await sdk.users.getAccounts(request);

    return formatAccounts(response.accounts, format);
  }
);
