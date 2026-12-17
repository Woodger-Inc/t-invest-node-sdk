/**
 * Переносит идентификатор счёта из CLI в запрос позиций для обоих режимов торговли.
 * Команда выбирает сервис и передаёт полученные позиции в отчёт.
 */

import type { PositionsRequest } from '../../../generated/operations';

interface PositionsRequestOptions {
  readonly 'account-id': string;
}

export function createPositionsRequest(options: PositionsRequestOptions): PositionsRequest {
  return {
    accountId: options['account-id']
  };
}
