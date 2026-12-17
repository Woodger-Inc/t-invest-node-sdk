import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import { PriceType, type MoneyValue } from '../../../generated/common';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type GetOrderStateRequest,
  type OrderState
} from '../../../generated/orders';
import { createSandboxOrderStateCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function orderState(overrides: Partial<OrderState> = {}): OrderState {
  return {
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
    stages: [],
    ...overrides
  } as OrderState;
}

describe('createSandboxOrderStateCommand', () => {
  test('passes the order date to getSandboxOrderState and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: GetOrderStateRequest | undefined;
    let closeCalls = 0;
    const command = createSandboxOrderStateCommand((options) => {
      receivedOptions = options;

      return {
        sandbox: {
          async getSandboxOrderState(request) {
            receivedRequest = request;

            return orderState();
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
        'sandbox',
        'order',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--order-id=sandbox-order-id',
        '--order-date=2026-06-19T10:00:00Z',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      accountId: 'sandbox-account-id',
      orderId: 'sandbox-order-id',
      priceType: PriceType.PRICE_TYPE_UNSPECIFIED,
      orderDate: new Date('2026-06-19T10:00:00.000Z')
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).orderId, 'sandbox-order-id');
  });
});
