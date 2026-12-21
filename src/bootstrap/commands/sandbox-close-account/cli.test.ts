import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { CloseSandboxAccountRequest } from '../../../generated/sandbox';
import { sandboxCloseAccountCommand } from './cli';

describe('sandboxCloseAccountCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(sandboxCloseAccountCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        run(
          ['sandbox', 'account', 'close', '--account-id=sandbox-account-id']
        ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls closeSandboxAccount', async () => {
    let receivedRequest: CloseSandboxAccountRequest | undefined;
    const run = createCommandRunner(sandboxCloseAccountCommand, () => {
      return {
        sandbox: {
          async closeSandboxAccount(request) {
            receivedRequest = request;

            return {};
          }
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'account',
        'close',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=sandbox-account-id',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      accountId: 'sandbox-account-id'
    });
    assert.deepEqual(JSON.parse(output), {
      accountId: 'sandbox-account-id',
      status: 'closed'
    });
  });
});
