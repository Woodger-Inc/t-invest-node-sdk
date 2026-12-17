import { PriceType } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type PostOrderResponse,
  type ReplaceOrderRequest
} from '../../../generated/orders';
import { createReplaceOrderCommand } from './cli';

function replaceOrderResponse(
  overrides: Partial<PostOrderResponse> = {}
): PostOrderResponse {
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

describe('createReplaceOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const command = createReplaceOrderCommand(() => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        commandFacade.run(
          command,
          [
            'order',
            'replace',
            '--account-id=account-id',
            '--order-id=order-id',
            '--idempotency-key=new-idempotency-key',
            '--quantity=5',
            '--price=101.5',
            '--price-type=currency'
          ],
          undefined
        ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls replaceOrder and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: ReplaceOrderRequest | undefined;
    let closeCalls = 0;
    const command = createReplaceOrderCommand((options) => {
      receivedOptions = options;

      return {
        orders: {
          async replaceOrder(request) {
            receivedRequest = request;

            return replaceOrderResponse();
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
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(receivedRequest?.idempotencyKey, 'new-idempotency-key');
    assert.equal(receivedRequest?.priceType, PriceType.PRICE_TYPE_CURRENCY);
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).orderId, 'replaced-order-id');
  });
});
