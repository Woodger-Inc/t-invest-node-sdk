import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue } from '../../../generated/common';
import type { PositionsRequest, PositionsResponse } from '../../../generated/operations';
import { positionsCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function positionsResponse(overrides: Partial<PositionsResponse> = {}): PositionsResponse {
  return {
    money: [money(100, 0)],
    blocked: [],
    securities: [],
    limitsLoadingInProgress: false,
    futures: [],
    options: [],
    ...overrides
  } as PositionsResponse;
}

describe('positionsCommand', () => {
  test('calls getPositions', async () => {
    let receivedRequest: PositionsRequest | undefined;
    const run = createCommandRunner(positionsCommand, () => {
      return {
        operations: {
          async getPositions(request) {
            receivedRequest = request;

            return positionsResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'operation',
        'positions',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, { accountId: 'account-id' });

    const report: unknown = JSON.parse(output);

    assert.ok(typeof report === 'object' && report !== null && 'money' in report);
    assert.deepEqual(report.money, [{ currency: 'rub', amount: '100' }]);
  });
});
