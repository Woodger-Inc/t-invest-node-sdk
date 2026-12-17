/**
 * Модуль CLI-команды `account info`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetInfoResponse } from '../../../generated/users';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatUserInfo, userInfoFormats } from './reporter';

type UserInfoSdk = {
  users: {
    getInfo(request: Record<string, never>): Promise<GetInfoResponse>;
  };
};

export const userInfoCommand = defineSdkCommand(
  {
    path: ['account', 'info'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: userInfoFormats,
        default: 'table'
      }
    }),
    prepare() {
      return {};
    }
  },
  async (sdk: UserInfoSdk, request, { format }) => {
    const response = await sdk.users.getInfo(request);

    return formatUserInfo(response, format);
  }
);
