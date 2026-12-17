import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  OrderDirection,
  OrderExecutionReportStatus,
  OrderType,
  type PostOrderResponse,
  type ReplaceOrderRequest
} from '../../../generated/orders';
import { sandboxReplaceOrderCommand } from './cli';

function replaceOrderResponse(overrides: Partial<PostOrderResponse> = {}): PostOrderResponse {
  return {
    orderId: 'sandbox-replaced-order-id',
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

describe('sandboxReplaceOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(sandboxReplaceOrderCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        run(
          [
            'sandbox',
            'order',
            'replace',
            '--account-id=sandbox-account-id',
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

  test('calls replaceSandboxOrder and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: ReplaceOrderRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(sandboxReplaceOrderCommand, (options) => {
      receivedOptions = options;

      return {
        sandbox: {
          async replaceSandboxOrder(request) {
            receivedRequest = request;

            return replaceOrderResponse();
          }
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'order',
        'replace',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--order-id=order-id',
        '--idempotency-key=new-idempotency-key',
        '--quantity=5',
        '--price=101.5',
        '--price-type=currency',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(receivedRequest?.idempotencyKey, 'new-idempotency-key');
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).orderId, 'sandbox-replaced-order-id');
  });
});
