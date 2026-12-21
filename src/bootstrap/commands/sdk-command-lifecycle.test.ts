import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createOutput, createTerminalApp } from 'icore';
import type { TInvestOptions } from '../../application/dto/t-invest-options';
import { accountsCommand } from './accounts/cli';
import { createCliOptions } from '../cli/app';
import { command } from '../cli/contract';
import { openSdk } from './sdk-command-lifecycle';

describe('openSdk', () => {
  test('keeps the SDK open until the last asynchronous write completes', async () => {
    const events: string[] = [];
    let receivedOptions: TInvestOptions | undefined;
    const app = createTerminalApp({
      commands: command.registry([accountsCommand]),
      createContext({ options }, scope) {
        return openSdk(options, scope, (config) => {
          receivedOptions = config;

          return {
            users: {
              async getAccounts() {
                events.push('request');

                return { accounts: [] };
              }
            },
            close() {
              events.push('close');
            }
          };
        });
      },
      output: createOutput({
        stdout: {
          async write() {
            await Promise.resolve();
            events.push('write');
          }
        }
      })
    });

    const exitCode = await app.run([
      'account', 'list', '--token=token', '--endpoint=localhost:50051',
      '--app-name=application', '--insecure', '--format=json'
    ]);

    assert.equal(exitCode, 0);
    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051',
      appName: 'application',
      useSsl: false
    });
    assert.deepEqual(events, ['request', 'write', 'close']);
  });

  test('closes the SDK once before reporting a failed request', async () => {
    const events: string[] = [];
    const output = createOutput({
      stderr: {
        write(chunk) {
          events.push(chunk);
        }
      }
    });
    const app = createTerminalApp({
      commands: command.registry([accountsCommand]),
      ...createCliOptions(output, (options) => {
        assert.deepEqual(options, { token: 'token', endpoint: 'localhost:50051' });

        return {
          users: {
            async getAccounts() {
              throw new Error('api failed');
            }
          },
          close(): void {
            events.push('close');
          }
        };
      })
    });

    const code = await app.run(['account', 'list', '--token=token', '--endpoint=localhost:50051']);

    assert.equal(code, 1);
    assert.deepEqual(events, ['close', 'api failed\n']);
  });

  test('closes the SDK once before reporting an output failure', async () => {
    const failure = new Error('stdout failed');
    const events: string[] = [];
    const app = createTerminalApp({
      commands: command.registry([accountsCommand]),
      createContext({ options }, scope) {
        return openSdk(options, scope, () => ({
          users: {
            async getAccounts() {
              return { accounts: [] };
            }
          },
          close() {
            events.push('close');
          }
        }));
      },
      output: createOutput({
        stdout: {
          write() {
            throw failure;
          }
        },
        stderr: {
          write(chunk) {
            events.push(chunk);
          }
        }
      }),
      errorPolicy: {
        renderError(error, context) {
          assert.equal(error, failure);

          return context.phase;
        }
      }
    });

    const code = await app.run(['account', 'list', '--token=token', '--endpoint=localhost:50051']);

    assert.equal(code, 1);
    assert.deepEqual(events, ['close', 'write']);
  });
});
