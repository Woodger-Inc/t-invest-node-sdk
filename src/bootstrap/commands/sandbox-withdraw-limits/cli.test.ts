import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { MoneyValue } from '../../../generated/common';
import type { WithdrawLimitsRequest, WithdrawLimitsResponse } from '../../../generated/operations';
import { createSandboxWithdrawLimitsCommand } from './cli';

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

describe('createSandboxWithdrawLimitsCommand', () => {
  test('calls getSandboxWithdrawLimits and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: WithdrawLimitsRequest | undefined;
    let closeCalls = 0;
    const command = createSandboxWithdrawLimitsCommand((options) => {
      receivedOptions = options;

      return {
        sandbox: {
          async getSandboxWithdrawLimits(request) {
            receivedRequest = request;

            return withdrawLimitsResponse();
          }
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await commandFacade.run(
      command,
      [
        'sandbox',
        'withdraw-limits',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      accountId: 'sandbox-account-id'
    });
    assert.equal(closeCalls, 1);

    const report: unknown = JSON.parse(output);

    assert.ok(typeof report === 'object' && report !== null && 'money' in report);
    assert.deepEqual(report.money, [{ currency: 'rub', amount: '100' }]);
  });
});
