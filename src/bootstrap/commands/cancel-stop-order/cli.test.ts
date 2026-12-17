import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { CancelStopOrderRequest } from '../../../generated/stoporders';
import { cancelStopOrderCommand } from './cli';

describe('cancelStopOrderCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(cancelStopOrderCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        run(
          [
            'stop-order',
            'cancel',
            '--account-id=account-id',
            '--stop-order-id=stop-order-id'
          ]
        ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls cancelStopOrder and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: CancelStopOrderRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(cancelStopOrderCommand, (options) => {
      receivedOptions = options;

      return {
        stopOrders: {
          async cancelStopOrder(request) {
            receivedRequest = request;

            return {
              time: new Date('2026-06-19T10:00:00.000Z')
            };
          }
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await run(
      [
        'stop-order',
        'cancel',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--stop-order-id=stop-order-id',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      accountId: 'account-id',
      stopOrderId: 'stop-order-id'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).time, '2026-06-19T10:00:00.000Z');
  });
});
