import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue, Quotation } from '../../../generated/common';
import {
  PortfolioRequest_CurrencyRequest as PortfolioCurrency,
  type PortfolioRequest,
  type PortfolioResponse
} from '../../../generated/operations';
import { sandboxPortfolioCommand } from './cli';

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

function portfolioResponse(overrides: Partial<PortfolioResponse> = {}): PortfolioResponse {
  return {
    totalAmountShares: money(1000, 0),
    totalAmountBonds: undefined,
    totalAmountEtf: undefined,
    totalAmountCurrencies: undefined,
    totalAmountFutures: undefined,
    expectedYield: quotation(1, 500000000),
    positions: [],
    accountId: 'sandbox-account-id',
    totalAmountOptions: undefined,
    totalAmountSp: undefined,
    totalAmountPortfolio: money(1000, 0),
    virtualPositions: [],
    ...overrides
  } as PortfolioResponse;
}

describe('sandboxPortfolioCommand', () => {
  test('calls getSandboxPortfolio', async () => {
    let receivedRequest: PortfolioRequest | undefined;
    const run = createCommandRunner(sandboxPortfolioCommand, () => {
      return {
        sandbox: {
          async getSandboxPortfolio(request) {
            receivedRequest = request;

            return portfolioResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'portfolio',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--currency=usd',
        '--format=json'
      ]
    );

    assert.equal(receivedRequest?.accountId, 'sandbox-account-id');
    assert.equal(receivedRequest?.currency, PortfolioCurrency.USD);
    assert.equal(JSON.parse(output).summary.accountId, 'sandbox-account-id');
  });
});
