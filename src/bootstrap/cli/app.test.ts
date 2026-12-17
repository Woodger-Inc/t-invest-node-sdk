import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createOutput, createTerminalApp } from 'icore';
import { withSdkOptions } from '../args/command-options';
import { instrumentIdWithDeprecatedFigiOptionsSchema } from '../args/instrument-id-options';
import { versionCommand } from '../commands/version/cli';
import { createCliOptions } from './app';
import { command, defineSdkCommand } from './contract';
import { renderVersionInfo } from './version';

describe('createCliOptions', () => {
  test('warns before opening the SDK for any command using the deprecated FIGI option', async () => {
    const events: string[] = [];
    const lookup = defineSdkCommand(
      {
        path: ['lookup'],
        options: withSdkOptions(instrumentIdWithDeprecatedFigiOptionsSchema),
        prepare({ options }) {
          return options['instrument-id'] ?? options.figi;
        }
      },
      (sdk: { lookup(id?: string): string }, id) => sdk.lookup(id)
    );
    const output = createOutput({
      stdout: {
        write(text) {
          events.push(text);
        }
      },
      stderr: {
        async write(text) {
          await Promise.resolve();
          events.push(text);
        }
      }
    });
    const app = createTerminalApp({
      commands: command.registry([lookup]),
      ...createCliOptions(output, () => {
        events.push('open');

        return {
          lookup(id?: string) {
            return id ?? 'all';
          },
          close(): void {
            events.push('close');
          }
        };
      })
    });
    const args = ['lookup', '--token=token', '--endpoint=localhost:50051'];

    assert.equal(await app.run([...args, '--figi=legacy']), 0);
    assert.equal(await app.run([...args, '--instrument-id=uid']), 0);
    assert.equal(await app.run(args), 0);
    assert.deepEqual(events, [
      "Warning: '--figi' is deprecated for this command; use '--instrument-id' instead.\n",
      'open', 'legacy', 'close',
      'open', 'uid', 'close',
      'open', 'all', 'close'
    ]);
  });

  test('does not suggest an instrument-id option absent from the schema', async () => {
    const byFigi = defineSdkCommand(
      {
        path: ['by-figi'],
        options: withSdkOptions({ figi: { type: 'string', required: true } }),
        prepare({ options }) {
          return options.figi;
        }
      },
      (sdk: { lookup(figi: string): string }, figi) => sdk.lookup(figi)
    );
    const events: string[] = [];
    const output = createOutput({
      stdout: {
        write(text) {
          events.push(text);
        }
      },
      stderr: {
        write(text) {
          assert.fail(text);
        }
      }
    });
    const app = createTerminalApp({
      commands: command.registry([byFigi]),
      ...createCliOptions(output, () => ({
        lookup: (figi: string) => figi,
        close(): void {
          events.push('close');
        }
      }))
    });

    const code = await app.run(['by-figi', '--figi=id', '--token=token', '--endpoint=localhost:1']);

    assert.equal(code, 0);
    assert.deepEqual(events, ['id', 'close']);
  });

  test('runs utility commands without requesting an SDK', async () => {
    let stdout = '';
    const output = createOutput({
      stdout: {
        write(text) {
          stdout += text;
        }
      }
    });
    const app = createTerminalApp({
      commands: command.registry([versionCommand]),
      ...createCliOptions(output, () => assert.fail('Unexpected SDK creation'))
    });

    assert.equal(await app.run(['version']), 0);
    assert.equal(stdout, renderVersionInfo());
  });
});
