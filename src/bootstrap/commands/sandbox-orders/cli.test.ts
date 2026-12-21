import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { MoneyValue } from '../../../generated/common';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type GetOrdersRequest,
  type GetOrdersResponse
} from '../../../generated/orders';
import { sandboxOrdersCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function ordersResponse(overrides: Partial<GetOrdersResponse> = {}): GetOrdersResponse {
  return {
    orders: [
      {
        orderId: 'sandbox-order-id',
        orderRequestId: 'request-id',
        figi: 'BBG00QPYJ5H0',
        instrumentUid: 'instrument-uid',
        executionReportStatus:
          OrderExecutionReportStatus.EXECUTION_REPORT_STATUS_NEW,
        direction: OrderDirection.ORDER_DIRECTION_BUY,
        orderType: OrderType.ORDER_TYPE_LIMIT,
        lotsRequested: 10,
        lotsExecuted: 2,
        initialOrderPrice: money(100, 0),
        executedOrderPrice: undefined,
        totalOrderAmount: undefined,
        averagePositionPrice: undefined,
        initialCommission: undefined,
        executedCommission: undefined,
        initialSecurityPrice: undefined,
        serviceCommission: undefined,
        currency: 'rub',
        orderDate: new Date('2026-06-19T10:00:00.000Z'),
        stages: []
      }
    ],
    ...overrides
  } as GetOrdersResponse;
}

describe('sandboxOrdersCommand', () => {
  test('calls getSandboxOrders', async () => {
    let receivedRequest: GetOrdersRequest | undefined;
    const run = createCommandRunner(sandboxOrdersCommand, () => {
      return {
        sandbox: {
          async getSandboxOrders(request) {
            receivedRequest = request;

            return ordersResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'order',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--format=json'
      ]
    );

    assert.equal(receivedRequest?.accountId, 'sandbox-account-id');

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'orderId' in row);
    assert.equal(row.orderId, 'sandbox-order-id');
  });
});
