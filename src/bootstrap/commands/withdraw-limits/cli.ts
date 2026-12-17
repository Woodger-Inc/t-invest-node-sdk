/**
 * Модуль CLI-команды `operation withdraw-limits`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { WithdrawLimitsRequest, WithdrawLimitsResponse } from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatWithdrawLimits, withdrawLimitsFormats } from './reporter';
import { createWithdrawLimitsRequest } from './request.mapper';

type WithdrawLimitsSdk = {
  operations: {
    getWithdrawLimits(request: WithdrawLimitsRequest): Promise<WithdrawLimitsResponse>;
  };
  close(): void;
};

export const withdrawLimitsCommand = sdkCommand<WithdrawLimitsSdk>().define(
  {
    path: ['operation', 'withdraw-limits'],
    // icore проверяет опции команды вместе с общими настройками SDK.
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      format: {
        type: 'string',
        choices: withdrawLimitsFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createWithdrawLimitsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.operations.getWithdrawLimits(request);

      return formatWithdrawLimits(response, format);
    }
  }
);
