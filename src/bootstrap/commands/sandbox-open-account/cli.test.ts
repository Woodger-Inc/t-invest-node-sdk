import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { OpenSandboxAccountRequest } from '../../../generated/sandbox';
import { sandboxOpenAccountCommand } from './cli';

describe('sandboxOpenAccountCommand', () => {
  test('requires explicit confirmation before creating sdk', async () => {
    let sdkCreated = false;
    const run = createCommandRunner(sandboxOpenAccountCommand, () => {
      sdkCreated = true;
      throw new Error('must not create sdk');
    });

    await assert.rejects(
      () =>
        run(
          ['sandbox', 'account', 'open']
        ),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.equal(sdkCreated, false);
  });

  test('calls openSandboxAccount', async () => {
    let receivedRequest: OpenSandboxAccountRequest | undefined;
    const run = createCommandRunner(sandboxOpenAccountCommand, () => {
      return {
        sandbox: {
          async openSandboxAccount(request) {
            receivedRequest = request;

            return {
              accountId: 'sandbox-account-id'
            };
          }
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'account',
        'open',
        '--token=token',
        '--endpoint=localhost:50051',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {});
    assert.equal(JSON.parse(output).accountId, 'sandbox-account-id');
  });
});
