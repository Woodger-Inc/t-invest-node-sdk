/**
 * Модуль CLI-команды `sandbox withdraw-limits`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { WithdrawLimitsRequest, WithdrawLimitsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createWithdrawLimitsRequest } from '../withdraw-limits/request.mapper';
import { formatWithdrawLimits, withdrawLimitsFormats } from '../withdraw-limits/reporter';

type SandboxWithdrawLimitsSdk = {
  sandbox: {
    getSandboxWithdrawLimits(request: WithdrawLimitsRequest): Promise<WithdrawLimitsResponse>;
  };
};

export const sandboxWithdrawLimitsCommand = defineSdkCommand(
  {
    path: ['sandbox', 'withdraw-limits'],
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
  async (sdk: SandboxWithdrawLimitsSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxWithdrawLimits(request);

    return formatWithdrawLimits(response, format);
  }
);
