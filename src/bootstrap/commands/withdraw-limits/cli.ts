/**
 * Модуль CLI-команды `operation withdraw-limits`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { WithdrawLimitsRequest, WithdrawLimitsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { withdrawLimitsOptionsSchema } from './options';
import { formatWithdrawLimits } from './reporter';
import { createWithdrawLimitsRequest } from './request.mapper';

type WithdrawLimitsSdk = {
  operations: {
    getWithdrawLimits(request: WithdrawLimitsRequest): Promise<WithdrawLimitsResponse>;
  };
};

export const withdrawLimitsCommand = defineSdkCommand(
  {
    path: ['operation', 'withdraw-limits'],
    // icore проверяет опции команды вместе с общими настройками SDK.
    options: withdrawLimitsOptionsSchema,
    prepare({ options }) {
      return createWithdrawLimitsRequest(options);
    }
  },
  async (sdk: WithdrawLimitsSdk, request, { format }) => {
    const response = await sdk.operations.getWithdrawLimits(request);

    return formatWithdrawLimits(response, format);
  }
);
