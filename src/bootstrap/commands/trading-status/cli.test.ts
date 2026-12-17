import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import { SecurityTradingStatus } from '../../../generated/common';
import type {
  GetTradingStatusRequest,
  GetTradingStatusResponse
} from '../../../generated/marketdata';
import { tradingStatusCommand, createTradingStatusRequest } from './cli';

function response(overrides: Partial<GetTradingStatusResponse> = {}): GetTradingStatusResponse {
  return {
    figi: 'BBG00QPYJ5H0',
    tradingStatus: SecurityTradingStatus.SECURITY_TRADING_STATUS_NORMAL_TRADING,
    limitOrderAvailableFlag: true,
    marketOrderAvailableFlag: false,
    apiTradeAvailableFlag: true,
    instrumentUid: 'instrument-uid',
    ...overrides
  } as GetTradingStatusResponse;
}

describe('trading-status/cli', () => {
  describe('createTradingStatusRequest', () => {
    test('returns generated getTradingStatus request', () => {
      const request = createTradingStatusRequest({
        'instrument-id': 'BBG00QPYJ5H0'
      });

      assert.deepEqual(request, {
        figi: undefined,
        instrumentId: 'BBG00QPYJ5H0'
      });
    });
  });

  describe('tradingStatusCommand', () => {
    test('calls getTradingStatus and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetTradingStatusRequest | undefined;
      let closeCalls = 0;
      const run = createCommandRunner(tradingStatusCommand, (options) => {
        receivedOptions = options;

        return {
          marketData: {
            async getTradingStatus(request) {
              receivedRequest = request;

              return response();
            }
          },
          close() {
            closeCalls += 1;
          }
        };
      });

      const output = await run(
        [
          'market',
          'status',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.deepEqual(receivedRequest, {
        figi: undefined,
        instrumentId: 'BBG00QPYJ5H0'
      });
      assert.equal(closeCalls, 1);
      assert.equal(
        JSON.parse(output).tradingStatus,
        'SECURITY_TRADING_STATUS_NORMAL_TRADING'
      );
    });
  });
});
