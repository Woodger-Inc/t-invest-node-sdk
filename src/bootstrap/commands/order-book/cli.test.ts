import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { Quotation } from '../../../generated/common';
import type {
  GetOrderBookRequest,
  GetOrderBookResponse,
  Order
} from '../../../generated/marketdata';
import { createOrderBookCommand, createOrderBookRequest } from './cli';

function quotation(units: number, nano: number): Quotation {
  return {
    units,
    nano
  };
}

function order(overrides: Partial<Order> = {}): Order {
  return {
    price: quotation(100, 250000000),
    quantity: 10,
    ...overrides
  } as Order;
}

function orderBookResponse(
  overrides: Partial<GetOrderBookResponse> = {}
): GetOrderBookResponse {
  return {
    figi: 'BBG00QPYJ5H0',
    depth: 10,
    bids: [order()],
    asks: [order({ price: quotation(101, 0), quantity: 4 })],
    lastPrice: quotation(100, 500000000),
    closePrice: quotation(99, 0),
    limitUp: quotation(120, 0),
    limitDown: quotation(80, 0),
    lastPriceTs: new Date('2026-06-19T10:00:00.000Z'),
    closePriceTs: new Date('2026-06-19T09:00:00.000Z'),
    orderbookTs: new Date('2026-06-19T10:01:00.000Z'),
    instrumentUid: 'instrument-uid',
    ...overrides
  } as GetOrderBookResponse;
}

describe('order-book/cli', () => {
  describe('createOrderBookRequest', () => {
    test('returns generated getOrderBook request', () => {
      const request = createOrderBookRequest({
        'instrument-id': 'BBG00QPYJ5H0',
        depth: 10
      });

      assert.deepEqual(request, {
        figi: undefined,
        instrumentId: 'BBG00QPYJ5H0',
        depth: 10
      });
    });
  });

  describe('createOrderBookCommand', () => {
    test('calls getOrderBook and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetOrderBookRequest | undefined;
      let closeCalls = 0;
      const command = createOrderBookCommand((options) => {
        receivedOptions = options;

        return {
    marketData: {
            async getOrderBook(request) {
              receivedRequest = request;

              return orderBookResponse();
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
          'order-book',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0',
          '--depth=10',
          '--format=json'
        ],
        undefined
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.deepEqual(receivedRequest, {
        figi: undefined,
        instrumentId: 'BBG00QPYJ5H0',
        depth: 10
      });
      assert.equal(closeCalls, 1);
      assert.equal(JSON.parse(output).instrumentUid, 'instrument-uid');
    });
  });
});
