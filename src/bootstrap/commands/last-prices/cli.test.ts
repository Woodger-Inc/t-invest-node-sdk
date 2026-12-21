import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { Quotation } from '../../../generated/common';
import {
  GetLastPricesRequest,
  type GetLastPricesResponse,
  type LastPrice
} from '../../../generated/marketdata';
import { lastPricesCommand, createLastPricesRequest } from './cli';

function quotation(units: number, nano: number): Quotation {
  return {
    units,
    nano
  };
}

function lastPrice(overrides: Partial<LastPrice> = {}): LastPrice {
  return {
    figi: 'BBG00QPYJ5H0',
    price: quotation(100, 0),
    time: new Date('2026-06-19T10:00:00.000Z'),
    instrumentUid: 'instrument-uid',
    ...overrides
  } as LastPrice;
}

function lastPricesResponse(overrides: Partial<GetLastPricesResponse> = {}): GetLastPricesResponse {
  return {
    lastPrices: [lastPrice()],
    ...overrides
  } as GetLastPricesResponse;
}

describe('last-prices/cli', () => {
  describe('createLastPricesRequest', () => {
    test('returns generated getLastPrices request', () => {
      const request = createLastPricesRequest({
        'instrument-id': 'BBG00QPYJ5H0,instrument-uid'
      });

      assert.deepEqual(request.instrumentId, [
        'BBG00QPYJ5H0',
        'instrument-uid'
      ]);
      assert.doesNotMatch(
        JSON.stringify(GetLastPricesRequest.toJSON(request)),
        /"figi":/
      );
    });
  });

  describe('lastPricesCommand', () => {
    test('calls getLastPrices', async () => {
      let receivedRequest: GetLastPricesRequest | undefined;
      const run = createCommandRunner(lastPricesCommand, () => {
        return {
          marketData: {
            async getLastPrices(request) {
              receivedRequest = request;

              return lastPricesResponse();
            }
          }
        };
      });

      const output = await run(
        [
          'market',
          'last-prices',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0,instrument-uid',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest?.instrumentId, [
        'BBG00QPYJ5H0',
        'instrument-uid'
      ]);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'figi' in row);
      assert.equal(row.figi, 'BBG00QPYJ5H0');
    });
  });
});
