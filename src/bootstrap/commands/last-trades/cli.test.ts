import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { Quotation } from '../../../generated/common';
import {
  GetLastTradesRequest,
  TradeDirection,
  type GetLastTradesResponse,
  type Trade
} from '../../../generated/marketdata';
import { lastTradesCommand, createLastTradesRequest } from './cli';

function quotation(units: number, nano: number): Quotation {
  return {
    units,
    nano
  };
}

function trade(overrides: Partial<Trade> = {}): Trade {
  return {
    figi: 'BBG00QPYJ5H0',
    direction: TradeDirection.TRADE_DIRECTION_BUY,
    price: quotation(100, 500000000),
    quantity: 10,
    time: new Date('2026-06-19T10:00:00.000Z'),
    instrumentUid: 'instrument-uid',
    ...overrides
  } as Trade;
}

function lastTradesResponse(overrides: Partial<GetLastTradesResponse> = {}): GetLastTradesResponse {
  return {
    trades: [trade()],
    ...overrides
  } as GetLastTradesResponse;
}

describe('last-trades/cli', () => {
  describe('createLastTradesRequest', () => {
    test('returns generated getLastTrades request', () => {
      const request = createLastTradesRequest({
        'instrument-id': 'BBG00QPYJ5H0',
        from: '2026-06-19T10:00:00.000Z',
        to: '2026-06-19T11:00:00.000Z'
      });

      assert.equal(request.instrumentId, 'BBG00QPYJ5H0');
      assert.equal(request.from?.toISOString(), '2026-06-19T10:00:00.000Z');
      assert.equal(request.to?.toISOString(), '2026-06-19T11:00:00.000Z');
      assert.doesNotMatch(
        JSON.stringify(GetLastTradesRequest.toJSON(request)),
        /"figi":/
      );
    });

    test('throws when from is later than to', () => {
      assert.throws(
        () =>
          createLastTradesRequest({
            'instrument-id': 'BBG00QPYJ5H0',
            from: '2026-06-19T11:00:00.000Z',
            to: '2026-06-19T10:00:00.000Z'
          }),
        /Expected '--from' to be earlier/
      );
    });
  });

  describe('lastTradesCommand', () => {
    test('calls getLastTrades', async () => {
      let receivedRequest: GetLastTradesRequest | undefined;
      const run = createCommandRunner(lastTradesCommand, () => {
        return {
          marketData: {
            async getLastTrades(request) {
              receivedRequest = request;

              return lastTradesResponse();
            }
          }
        };
      });

      const output = await run(
        [
          'market',
          'trades',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0',
          '--from=2026-06-19T10:00:00.000Z',
          '--to=2026-06-19T11:00:00.000Z',
          '--format=json'
        ]
      );

      assert.equal(receivedRequest?.instrumentId, 'BBG00QPYJ5H0');
      assert.equal(
        receivedRequest?.from?.toISOString(),
        '2026-06-19T10:00:00.000Z'
      );
      assert.equal(
        receivedRequest?.to?.toISOString(),
        '2026-06-19T11:00:00.000Z'
      );

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'figi' in row);
      assert.equal(row.figi, 'BBG00QPYJ5H0');
    });
  });
});
