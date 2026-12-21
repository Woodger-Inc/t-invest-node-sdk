import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue, Quotation } from '../../../generated/common';
import type {
  GetMarginAttributesRequest,
  GetMarginAttributesResponse
} from '../../../generated/users';
import { marginAttributesCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function quotation(units: number, nano: number): Quotation {
  return {
    units,
    nano
  };
}

function response(
  overrides: Partial<GetMarginAttributesResponse> = {}
): GetMarginAttributesResponse {
  return {
    liquidPortfolio: money(1000, 0),
    startingMargin: money(200, 0),
    minimalMargin: money(100, 0),
    fundsSufficiencyLevel: quotation(5, 500000000),
    amountOfMissingFunds: money(0, 0),
    correctedMargin: money(250, 0),
    ...overrides
  } as GetMarginAttributesResponse;
}

describe('marginAttributesCommand', () => {
  test('calls getMarginAttributes', async () => {
    let receivedRequest: GetMarginAttributesRequest | undefined;
    const run = createCommandRunner(marginAttributesCommand, () => {
      return {
        users: {
          async getMarginAttributes(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'account',
        'margin',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      accountId: 'account-id'
    });
    assert.deepEqual(JSON.parse(output).liquidPortfolio, {
      currency: 'rub',
      amount: '1000'
    });
  });
});
