/**
 * Модуль CLI-команды `account tariff`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetUserTariffResponse } from '../../../generated/users';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatUserTariff, userTariffFormats } from './reporter';

type UserTariffSdk = {
  users: {
    getUserTariff(request: Record<string, never>): Promise<GetUserTariffResponse>;
  };
  close(): void;
};

export const userTariffCommand = sdkCommand<UserTariffSdk>().define(
  {
    path: ['account', 'tariff'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: userTariffFormats,
        default: 'table'
      }
    }),
    prepare() {
      return {};
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.users.getUserTariff(request);

      return formatUserTariff(response, format);
    }
  }
);
