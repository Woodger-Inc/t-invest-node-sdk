import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { Quotation } from '../../../generated/common';
import {
  GetLastTradesRequest,
  TradeDirection,
  type GetLastTradesResponse,
  type Trade
} from '../../../generated/marketdata';
import { createLastTradesCommand, createLastTradesRequest } from './cli';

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

  describe('createLastTradesCommand', () => {
    test('calls getLastTrades and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetLastTradesRequest | undefined;
      let closeCalls = 0;
      const command = createLastTradesCommand((options) => {
        receivedOptions = options;

        return {
          marketData: {
            async getLastTrades(request) {
              receivedRequest = request;

              return lastTradesResponse();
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
          'market',
          'trades',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0',
          '--from=2026-06-19T10:00:00.000Z',
          '--to=2026-06-19T11:00:00.000Z',
          '--format=json'
        ],
        undefined
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.equal(receivedRequest?.instrumentId, 'BBG00QPYJ5H0');
      assert.equal(
        receivedRequest?.from?.toISOString(),
        '2026-06-19T10:00:00.000Z'
      );
      assert.equal(
        receivedRequest?.to?.toISOString(),
        '2026-06-19T11:00:00.000Z'
      );
      assert.equal(closeCalls, 1);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'figi' in row);
      assert.equal(row.figi, 'BBG00QPYJ5H0');
    });
  });
});
