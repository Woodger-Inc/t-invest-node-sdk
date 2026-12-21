import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { CancelOrderRequest } from '../../../generated/orders';
import { cancelOrderCommand } from './cli';

describe('cancelOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(cancelOrderCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () => run(
        ['order', 'cancel', '--account-id=account-id', '--order-id=order-id']
      ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls cancelOrder', async () => {
    let receivedRequest: CancelOrderRequest | undefined;
    const run = createCommandRunner(cancelOrderCommand, () => {
      return {
        orders: {
          async cancelOrder(request) {
            receivedRequest = request;

            return {
              time: new Date('2026-06-19T10:00:00.000Z'),
              responseMetadata: undefined
            };
          }
        }
      };
    });

    const output = await run(
      [
        'order',
        'cancel',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--order-id=order-id',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      accountId: 'account-id',
      orderId: 'order-id'
    });
    assert.equal(JSON.parse(output).time, '2026-06-19T10:00:00.000Z');
  });
});
