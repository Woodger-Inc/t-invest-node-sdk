import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { CancelOrderRequest } from '../../../generated/orders';
import { sandboxCancelOrderCommand } from './cli';

describe('sandboxCancelOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(sandboxCancelOrderCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () => run(
        [
          'sandbox',
          'order',
          'cancel',
          '--account-id=sandbox-account-id',
          '--order-id=order-id'
        ]
      ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls cancelSandboxOrder', async () => {
    let receivedRequest: CancelOrderRequest | undefined;
    const run = createCommandRunner(sandboxCancelOrderCommand, () => {
      return {
        sandbox: {
          async cancelSandboxOrder(request) {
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
        'sandbox',
        'order',
        'cancel',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--order-id=order-id',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      accountId: 'sandbox-account-id',
      orderId: 'order-id'
    });
    assert.equal(JSON.parse(output).time, '2026-06-19T10:00:00.000Z');
  });
});
