import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { PriceType, type MoneyValue } from '../../../generated/common';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type GetOrderStateRequest,
  type OrderState
} from '../../../generated/orders';
import { orderStateCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function orderState(overrides: Partial<OrderState> = {}): OrderState {
  return {
    orderId: 'order-id',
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
    stages: [],
    ...overrides
  } as OrderState;
}

describe('orderStateCommand', () => {
  const args = [
    'order',
    'show',
    '--token=token',
    '--endpoint=localhost:50051',
    '--account-id=account-id',
    '--order-id=order-id',
    '--format=json'
  ];

  test('calls getOrderState with an optional order date', async () => {
    let receivedRequest: GetOrderStateRequest | undefined;
    const run = createCommandRunner(orderStateCommand, () => {
      return {
        orders: {
          async getOrderState(request) {
            receivedRequest = request;

            return orderState();
          }
        }
      };
    });

    const output = await run(args);

    const expectedRequest = {
      accountId: 'account-id',
      orderId: 'order-id',
      priceType: PriceType.PRICE_TYPE_UNSPECIFIED
    };

    assert.deepEqual(receivedRequest, expectedRequest);
    assert.equal(JSON.parse(output).orderId, 'order-id');

    await run(
      [...args, '--order-date=2026-06-19T13:00:00+03:00']
    );

    assert.deepEqual(receivedRequest, {
      ...expectedRequest,
      orderDate: new Date('2026-06-19T10:00:00.000Z')
    });
  });

  test('rejects an order date without a timezone before creating sdk', async () => {
    const run = createCommandRunner(orderStateCommand, () => {
      assert.fail('SDK should not be created for an invalid date');
    });

    await assert.rejects(
      run([...args, '--order-date=2026-06-19T10:00:00']),
      /--order-date.*explicit timezone/
    );
  });
});
