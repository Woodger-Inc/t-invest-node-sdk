/**
 * Готовит запрос доступных для вывода средств по идентификатору счёта из CLI.
 * Команды для реального счёта и песочницы сами вызывают соответствующий сервис.
 */

import type { WithdrawLimitsRequest } from '../../../generated/operations';

interface WithdrawLimitsRequestOptions {
  readonly 'account-id': string;
}

export function createWithdrawLimitsRequest(
  options: WithdrawLimitsRequestOptions
): WithdrawLimitsRequest {
  return {
    accountId: options['account-id']
  };
}
