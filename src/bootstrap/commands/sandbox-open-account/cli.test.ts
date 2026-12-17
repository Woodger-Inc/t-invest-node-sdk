import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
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

  test('calls openSandboxAccount and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: OpenSandboxAccountRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(sandboxOpenAccountCommand, (options) => {
      receivedOptions = options;

      return {
        sandbox: {
          async openSandboxAccount(request) {
            receivedRequest = request;

            return {
              accountId: 'sandbox-account-id'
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
        'sandbox',
        'account',
        'open',
        '--token=token',
        '--endpoint=localhost:50051',
        '--confirm',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {});
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).accountId, 'sandbox-account-id');
  });
});
