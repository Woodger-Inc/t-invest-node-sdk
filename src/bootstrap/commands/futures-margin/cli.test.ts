import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type {
  GetFuturesMarginRequest,
  GetFuturesMarginResponse
} from '../../../generated/instruments';
import { createFuturesMarginCommand, createFuturesMarginRequest } from './cli';

function response(
  overrides: Partial<GetFuturesMarginResponse> = {}
): GetFuturesMarginResponse {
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

  describe('createFuturesMarginCommand', () => {
    test('calls getFuturesMargin and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetFuturesMarginRequest | undefined;
      let getFuturesMarginCalls = 0;
      let closeCalls = 0;
      const command = createFuturesMarginCommand((options) => {
        receivedOptions = options;

        return {
          instruments: {
            async getFuturesMargin(request) {
              receivedRequest = request;
              getFuturesMarginCalls += 1;

              return response();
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
          'instrument',
          'future',
          'margin',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=FUTFIGI',
          '--format=json'
        ],
        undefined
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.equal(getFuturesMarginCalls, 1);
      assert.deepEqual(receivedRequest, {
        figi: '',
        instrumentId: 'FUTFIGI'
      });
      assert.equal(closeCalls, 1);
      assert.deepEqual(JSON.parse(output).initialMarginOnBuy, {
        currency: 'rub',
        amount: '1000.25'
      });
    });
  });
});
