import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import type { MoneyValue } from '../../../generated/common';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type GetOrdersResponse,
  type OrderState
} from '../../../generated/orders';
import { createOrdersReport, formatOrdersReport } from './reporter';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function order(overrides: Partial<OrderState> = {}): OrderState {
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
    initialOrderPrice: money(100, 500000000),
    executedOrderPrice: money(20, 250000000),
    totalOrderAmount: money(200, 0),
    averagePositionPrice: money(10, 0),
    initialCommission: money(1, 0),
    executedCommission: money(0, 500000000),
    initialSecurityPrice: money(10, 0),
    serviceCommission: money(0, 250000000),
    currency: 'rub',
    orderDate: new Date('2026-06-19T10:00:00.000Z'),
    stages: [
      {
        price: money(10, 0),
        quantity: 2,
        tradeId: 'trade-id'
      }
    ],
    ...overrides
  } as OrderState;
}

function orders(overrides: Partial<GetOrdersResponse> = {}): GetOrdersResponse {
  return {
    orders: [order()],
    ...overrides
  } as GetOrdersResponse;
}

describe('orders/reporter', () => {
  describe('createOrdersReport', () => {
    test('maps generated order fields to stable report values', () => {
      const report = createOrdersReport(orders());

      assert.deepEqual(report[0], {
        orderId: 'order-id',
        orderRequestId: 'request-id',
        figi: 'BBG00QPYJ5H0',
        instrumentUid: 'instrument-uid',
        status: 'EXECUTION_REPORT_STATUS_NEW',
        direction: 'ORDER_DIRECTION_BUY',
        orderType: 'ORDER_TYPE_LIMIT',
        lotsRequested: 10,
        lotsExecuted: 2,
        initialOrderPrice: {
          currency: 'rub',
          amount: '100.5'
        },
        executedOrderPrice: {
          currency: 'rub',
          amount: '20.25'
        },
        totalOrderAmount: {
          currency: 'rub',
          amount: '200'
        },
        averagePositionPrice: {
          currency: 'rub',
          amount: '10'
        },
        initialCommission: {
          currency: 'rub',
          amount: '1'
        },
        executedCommission: {
          currency: 'rub',
          amount: '0.5'
        },
        serviceCommission: {
          currency: 'rub',
          amount: '0.25'
        },
        currency: 'rub',
        orderDate: '2026-06-19T10:00:00.000Z',
        stages: [
          {
            price: {
              currency: 'rub',
              amount: '10'
            },
            quantity: 2,
            tradeId: 'trade-id'
          }
        ]
      });
    });

    test('maps missing optional values to nulls and empty strings', () => {
      const [row] = createOrdersReport(orders({
        orders: [
          order({
            initialOrderPrice: undefined,
            executedOrderPrice: undefined,
            totalOrderAmount: undefined,
            averagePositionPrice: undefined,
            initialCommission: undefined,
            executedCommission: undefined,
            serviceCommission: undefined,
            orderDate: undefined,
            stages: [
              {
                price: undefined,
                quantity: 0,
                tradeId: '',
                executionTime: undefined
              }
            ]
          })
        ]
      }));

      assert.ok(row);
      assert.equal(row.initialOrderPrice, null);
      assert.equal(row.executedOrderPrice, null);
      assert.equal(row.totalOrderAmount, null);
      assert.equal(row.averagePositionPrice, null);
      assert.equal(row.initialCommission, null);
      assert.equal(row.executedCommission, null);
      assert.equal(row.serviceCommission, null);
      assert.equal(row.orderDate, '');

      const [stage] = row.stages;

      assert.ok(stage);
      assert.equal(stage.price, null);
    });
  });

  describe('formatOrdersReport', () => {
    test('formats report as table', () => {
      const output = formatOrdersReport(createOrdersReport(orders()), 'table');

      assert.match(output, /^orderId\s+figi\s+instrumentUid\s+status/m);
      assert.match(
        output,
        /order-id\s+BBG00QPYJ5H0\s+instrument-uid\s+EXECUTION_REPORT_STATUS_NEW/
      );
      assert.match(output, /ORDER_DIRECTION_BUY\s+ORDER_TYPE_LIMIT\s+10\s+2/);
      assert.match(
        output,
        /100.5 rub\s+20.25 rub\s+200 rub\s+2026-06-19T10:00:00.000Z/
      );
    });

    test('formats report as json', () => {
      const report = createOrdersReport(orders());

      const output = formatOrdersReport(report, 'json');

      assert.equal(output, `${JSON.stringify(report, null, 2)}\n`);
    });
  });
});
