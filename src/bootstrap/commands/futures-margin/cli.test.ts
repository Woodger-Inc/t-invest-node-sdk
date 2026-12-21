import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type {
  GetFuturesMarginRequest,
  GetFuturesMarginResponse
} from '../../../generated/instruments';
import { futuresMarginCommand, createFuturesMarginRequest } from './cli';

function response(overrides: Partial<GetFuturesMarginResponse> = {}): GetFuturesMarginResponse {
  return {
    initialMarginOnBuy: {
      currency: 'rub',
      units: 1000,
      nano: 250_000_000
    },
    initialMarginOnSell: {
      currency: 'rub',
      units: 1100,
      nano: 0
    },
    minPriceIncrement: {
      units: 1,
      nano: 0
    },
    minPriceIncrementAmount: {
      units: 10,
      nano: 500_000_000
    },
    ...overrides
  } as GetFuturesMarginResponse;
}

describe('futures-margin/cli', () => {
  describe('createFuturesMarginRequest', () => {
    test('returns generated getFuturesMargin request', () => {
      const request = createFuturesMarginRequest({
        'instrument-id': 'FUTFIGI'
      });

      assert.deepEqual(request, {
        figi: '',
        instrumentId: 'FUTFIGI'
      });
    });
  });

  describe('futuresMarginCommand', () => {
    test('calls getFuturesMargin', async () => {
      let receivedRequest: GetFuturesMarginRequest | undefined;
      let getFuturesMarginCalls = 0;
      const run = createCommandRunner(futuresMarginCommand, () => {
        return {
          instruments: {
            async getFuturesMargin(request) {
              receivedRequest = request;
              getFuturesMarginCalls += 1;

              return response();
            }
          }
        };
      });

      const output = await run(
        [
          'instrument',
          'future',
          'margin',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=FUTFIGI',
          '--format=json'
        ]
      );

      assert.equal(getFuturesMarginCalls, 1);
      assert.deepEqual(receivedRequest, {
        figi: '',
        instrumentId: 'FUTFIGI'
      });
      assert.deepEqual(JSON.parse(output).initialMarginOnBuy, {
        currency: 'rub',
        amount: '1000.25'
      });
    });
  });
});
