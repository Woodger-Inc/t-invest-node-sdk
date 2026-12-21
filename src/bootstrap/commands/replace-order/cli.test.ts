import { PriceType } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type PostOrderResponse,
  type ReplaceOrderRequest
} from '../../../generated/orders';
import { replaceOrderCommand } from './cli';

function replaceOrderResponse(overrides: Partial<PostOrderResponse> = {}): PostOrderResponse {
  return {
    orderId: 'replaced-order-id',
    executionReportStatus:
      OrderExecutionReportStatus.EXECUTION_REPORT_STATUS_NEW,
    lotsRequested: 5,
    lotsExecuted: 0,
    initialOrderPrice: undefined,
    executedOrderPrice: undefined,
    totalOrderAmount: undefined,
    initialCommission: undefined,
    executedCommission: undefined,
    aciValue: undefined,
    figi: 'BBG00QPYJ5H0',
    direction: OrderDirection.ORDER_DIRECTION_SELL,
    initialSecurityPrice: undefined,
    orderType: OrderType.ORDER_TYPE_LIMIT,
    message: 'replaced',
    initialOrderPricePt: undefined,
    instrumentUid: 'instrument-uid',
    ...overrides
  } as PostOrderResponse;
}

describe('replaceOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(replaceOrderCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        run(
          [
            'order',
            'replace',
            '--account-id=account-id',
            '--order-id=order-id',
            '--idempotency-key=new-idempotency-key',
            '--quantity=5',
            '--price=101.5',
            '--price-type=currency'
          ]
        ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls replaceOrder', async () => {
    let receivedRequest: ReplaceOrderRequest | undefined;
    const run = createCommandRunner(replaceOrderCommand, () => {
      return {
        orders: {
          async replaceOrder(request) {
            receivedRequest = request;

            return replaceOrderResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'order',
        'replace',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--order-id=order-id',
        '--idempotency-key=new-idempotency-key',
        '--quantity=5',
        '--price=101.5',
        '--price-type=currency',
        '--confirm',
        '--format=json'
      ]
    );

    assert.equal(receivedRequest?.idempotencyKey, 'new-idempotency-key');
    assert.equal(receivedRequest?.priceType, PriceType.PRICE_TYPE_CURRENCY);
    assert.equal(JSON.parse(output).orderId, 'replaced-order-id');
  });
});
