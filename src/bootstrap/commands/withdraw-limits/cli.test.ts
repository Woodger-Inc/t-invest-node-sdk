import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue } from '../../../generated/common';
import type { WithdrawLimitsRequest, WithdrawLimitsResponse } from '../../../generated/operations';
import { withdrawLimitsCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function withdrawLimitsResponse(
  overrides: Partial<WithdrawLimitsResponse> = {}
): WithdrawLimitsResponse {
  return {
    money: [money(100, 0)],
    blocked: [money(10, 0)],
    blockedGuarantee: [money(1, 500000000)],
    ...overrides
  } as WithdrawLimitsResponse;
}

describe('withdrawLimitsCommand', () => {
  test('calls getWithdrawLimits', async () => {
    let receivedRequest: WithdrawLimitsRequest | undefined;
    const run = createCommandRunner(withdrawLimitsCommand, () => {
      return {
        operations: {
          async getWithdrawLimits(request) {
            receivedRequest = request;

            return withdrawLimitsResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'operation',
        'withdraw-limits',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      accountId: 'account-id'
    });

    const report: unknown = JSON.parse(output);

    assert.ok(typeof report === 'object' && report !== null && 'money' in report);
    assert.deepEqual(report.money, [{ currency: 'rub', amount: '100' }]);
  });
});
