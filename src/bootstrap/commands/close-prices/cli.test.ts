import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { Quotation } from '../../../generated/common';
import type {
  GetClosePricesRequest,
  GetClosePricesResponse,
  InstrumentClosePriceResponse
} from '../../../generated/marketdata';
import { closePricesCommand, createClosePricesRequest } from './cli';

function quotation(units: number, nano: number): Quotation {
  return {
    units,
    nano
  };
}

function closePrice(
  overrides: Partial<InstrumentClosePriceResponse> = {}
): InstrumentClosePriceResponse {
  return {
    figi: 'BBG00QPYJ5H0',
    instrumentUid: 'instrument-uid',
    price: quotation(100, 0),
    time: new Date('2026-06-19T00:00:00.000Z'),
    ...overrides
  } as InstrumentClosePriceResponse;
}

function closePricesResponse(
  overrides: Partial<GetClosePricesResponse> = {}
): GetClosePricesResponse {
  return {
    closePrices: [closePrice()],
    ...overrides
  } as GetClosePricesResponse;
}

describe('close-prices/cli', () => {
  describe('createClosePricesRequest', () => {
    test('returns generated getClosePrices request', () => {
      const request = createClosePricesRequest({
        'instrument-id': 'BBG00QPYJ5H0,instrument-uid'
      });

      assert.deepEqual(request.instruments, [
        { instrumentId: 'BBG00QPYJ5H0' },
        { instrumentId: 'instrument-uid' }
      ]);
    });
  });

  describe('closePricesCommand', () => {
    test('calls getClosePrices', async () => {
      let receivedRequest: GetClosePricesRequest | undefined;
      const run = createCommandRunner(closePricesCommand, () => {
        return {
    marketData: {
            async getClosePrices(request) {
              receivedRequest = request;

              return closePricesResponse();
            }
          }
        };
      });

      const output = await run(
        [
          'market',
          'close-prices',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0,instrument-uid',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest?.instruments, [
        { instrumentId: 'BBG00QPYJ5H0' },
        { instrumentId: 'instrument-uid' }
      ]);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'figi' in row);
      assert.equal(row.figi, 'BBG00QPYJ5H0');
    });
  });
});
