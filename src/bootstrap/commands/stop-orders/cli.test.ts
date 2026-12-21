import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue } from '../../../generated/common';
import {
  StopOrderDirection,
  StopOrderStatusOption,
  StopOrderType,
  type GetStopOrdersRequest,
  type GetStopOrdersResponse,
  type StopOrder
} from '../../../generated/stoporders';
import { stopOrdersCommand, createStopOrdersRequest } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function stopOrder(overrides: Partial<StopOrder> = {}): StopOrder {
  return {
    stopOrderId: 'stop-order-id',
    lotsRequested: 10,
    figi: 'BBG00QPYJ5H0',
    direction: StopOrderDirection.STOP_ORDER_DIRECTION_BUY,
    currency: 'rub',
    orderType: StopOrderType.STOP_ORDER_TYPE_STOP_LOSS,
    createDate: new Date('2026-06-19T10:00:00.000Z'),
    activationDateTime: undefined,
    expirationTime: new Date('2026-06-20T10:00:00.000Z'),
    price: money(100, 0),
    stopPrice: money(95, 500000000),
    instrumentUid: 'instrument-uid',
    ...overrides
  } as StopOrder;
}

function stopOrdersResponse(overrides: Partial<GetStopOrdersResponse> = {}): GetStopOrdersResponse {
  return {
    stopOrders: [stopOrder()],
    ...overrides
  } as GetStopOrdersResponse;
}

describe('stop-orders/cli', () => {
  describe('createStopOrdersRequest', () => {
    test('returns generated getStopOrders request', () => {
      const request = createStopOrdersRequest({
        'account-id': 'account-id'
      });

      assert.deepEqual(request, {
        accountId: 'account-id',
        status: StopOrderStatusOption.STOP_ORDER_STATUS_UNSPECIFIED,
        from: undefined,
        to: undefined
      });
    });
  });

  describe('stopOrdersCommand', () => {
    test('calls getStopOrders', async () => {
      let receivedRequest: GetStopOrdersRequest | undefined;
      const run = createCommandRunner(stopOrdersCommand, () => {
        return {
    stopOrders: {
            async getStopOrders(request) {
              receivedRequest = request;

              return stopOrdersResponse();
            }
          }
        };
      });

      const output = await run(
        [
          'stop-order',
          'list',
          '--token=token',
          '--endpoint=localhost:50051',
          '--account-id=account-id',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest, {
        accountId: 'account-id',
        status: StopOrderStatusOption.STOP_ORDER_STATUS_UNSPECIFIED,
        from: undefined,
        to: undefined
      });

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'stopOrderId' in row);
      assert.equal(row.stopOrderId, 'stop-order-id');
    });
  });
});
