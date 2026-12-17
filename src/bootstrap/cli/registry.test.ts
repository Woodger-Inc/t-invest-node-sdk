import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { isPreparedCommandName } from 'icore';
import { canonicalizeCommandName } from './domains';
import { commandLineCommands, resolveCommandWarnings } from './registry';
import { renderVersionInfo } from './version';

const legacyCommandNames = [
  'compile-proto',
  'help',
  'instruments bond-by',
  'instruments bonds',
  'instruments currencies',
  'instruments currency-by',
  'instruments edit-favorites',
  'instruments etf-by',
  'instruments etfs',
  'instruments find-instrument',
  'instruments future-by',
  'instruments futures',
  'instruments get-accrued-interests',
  'instruments get-asset-by',
  'instruments get-assets',
  'instruments get-bond-coupons',
  'instruments get-brand-by',
  'instruments get-brands',
  'instruments get-countries',
  'instruments get-dividends',
  'instruments get-favorites',
  'instruments get-futures-margin',
  'instruments get-instrument-by',
  'instruments option-by',
  'instruments options-by',
  'instruments share-by',
  'instruments shares',
  'instruments trading-schedules',
  'marketdata get-candles',
  'marketdata get-close-prices',
  'marketdata get-last-prices',
  'marketdata get-last-trades',
  'marketdata get-order-book',
  'marketdata get-trading-status',
  'marketdata get-trading-statuses',
  'operations get-broker-report',
  'operations get-dividends-foreign-issuer',
  'operations get-operations',
  'operations get-operations-by-cursor',
  'operations get-portfolio',
  'operations get-positions',
  'operations get-withdraw-limits',
  'orders cancel-order',
  'orders get-order-state',
  'orders get-orders',
  'orders post-order',
  'orders replace-order',
  'stoporders cancel-stop-order',
  'stoporders get-stop-orders',
  'stoporders post-stop-order',
  'stream run',
  'users get-accounts',
  'users get-info',
  'users get-margin-attributes',
  'users get-user-tariff',
  'version'
] as const;

const technicalCompatibilityCommandNames = [
  'account get-accounts',
  'account get-info',
  'account get-margin-attributes',
  'account get-user-tariff',
  'instrument bond-by',
  'instrument bonds',
  'instrument currencies',
  'instrument currency-by',
  'instrument edit-favorites',
  'instrument etf-by',
  'instrument etfs',
  'instrument find-instrument',
  'instrument future-by',
  'instrument futures',
  'instrument get-accrued-interests',
  'instrument get-asset-by',
  'instrument get-assets',
  'instrument get-bond-coupons',
  'instrument get-brand-by',
  'instrument get-brands',
  'instrument get-countries',
  'instrument get-dividends',
  'instrument get-favorites',
  'instrument get-futures-margin',
  'instrument get-instrument-by',
  'instrument option-by',
  'instrument options-by',
  'instrument share-by',
  'instrument shares',
  'instrument trading-schedules',
  'market get-candles',
  'market get-close-prices',
  'market get-last-prices',
  'market get-last-trades',
  'market get-order-book',
  'market get-trading-status',
  'market get-trading-statuses',
  'operation get-broker-report',
  'operation get-dividends-foreign-issuer',
  'operation get-operations',
  'operation get-operations-by-cursor',
  'operation get-portfolio',
  'operation get-positions',
  'operation get-withdraw-limits',
  'order cancel-order',
  'order get-order-state',
  'order get-orders',
  'order post-order',
  'order replace-order',
  'sandbox cancel-sandbox-order',
  'sandbox close-sandbox-account',
  'sandbox get-sandbox-accounts',
  'sandbox get-sandbox-operations',
  'sandbox get-sandbox-operations-by-cursor',
  'sandbox get-sandbox-order-state',
  'sandbox get-sandbox-orders',
  'sandbox get-sandbox-portfolio',
  'sandbox get-sandbox-positions',
  'sandbox get-sandbox-withdraw-limits',
  'sandbox open-sandbox-account',
  'sandbox post-sandbox-order',
  'sandbox replace-sandbox-order',
  'sandbox sandbox-pay-in',
  'stop-order cancel-stop-order',
  'stop-order get-stop-orders',
  'stop-order post-stop-order'
] as const;

const preferredCommandNames = [
  'account info',
  'account list',
  'account margin',
  'account tariff',
  'dev compile-proto',
  'instrument asset list',
  'instrument asset show',
  'instrument bond accrued',
  'instrument bond coupons',
  'instrument bond list',
  'instrument bond show',
  'instrument brand list',
  'instrument brand show',
  'instrument country list',
  'instrument currency list',
  'instrument currency show',
  'instrument dividends',
  'instrument etf list',
  'instrument etf show',
  'instrument favorite edit',
  'instrument favorite list',
  'instrument future list',
  'instrument future margin',
  'instrument future show',
  'instrument option list',
  'instrument option show',
  'instrument schedules',
  'instrument search',
  'instrument share list',
  'instrument share show',
  'instrument show',
  'market candles',
  'market close-prices',
  'market last-prices',
  'market order-book',
  'market status',
  'market statuses',
  'market trades',
  'operation broker-report',
  'operation foreign-dividends-report',
  'operation list',
  'operation page',
  'operation portfolio',
  'operation positions',
  'operation withdraw-limits',
  'order cancel',
  'order list',
  'order place',
  'order replace',
  'order show',
  'sandbox account close',
  'sandbox account list',
  'sandbox account open',
  'sandbox operation list',
  'sandbox operation page',
  'sandbox order cancel',
  'sandbox order list',
  'sandbox order place',
  'sandbox order replace',
  'sandbox order show',
  'sandbox pay-in',
  'sandbox portfolio',
  'sandbox position list',
  'sandbox withdraw-limits',
  'stop-order cancel',
  'stop-order list',
  'stop-order place'
] as const;

const canonicalCommandNames = [
  ...preferredCommandNames,
  'stream run',
  'mcp serve',
  'help',
  'version'
] as const;

const acceptedCommandNames = [
  ...new Set([
    ...legacyCommandNames,
    ...technicalCompatibilityCommandNames,
    ...canonicalCommandNames
  ])
] as const;

function commandPath(commandName: string): string[] {
  return commandName.split(' ');
}

describe('commandLineCommands', () => {
  test('contains canonical command names only', () => {
    assert.deepEqual(
      [...commandLineCommands.names].sort(),
      [...canonicalCommandNames].sort()
    );
  });

  test('resolves every accepted path to its canonical command', () => {
    for (const commandName of acceptedCommandNames) {
      const path = commandPath(commandName);
      const command = commandLineCommands.resolve(path);
      const canonicalName = canonicalizeCommandName(commandName);

      assert.equal(command.name, canonicalName);
      assert.deepEqual(command.path, commandPath(canonicalName));
      assert.deepEqual(command.matchedPath, path);
    }
  });

  test(
    'prepares an alias with canonical identity and the matched path',
    async () => {
      const prepared = await commandLineCommands.prepare([
        'users',
        'get-accounts',
        '--format=json'
      ]);

      if (!isPreparedCommandName(prepared, 'account list')) {
        assert.fail(`Expected 'account list', received '${prepared.name}'`);
      }

      assert.deepEqual(prepared.path, ['account', 'list']);
      assert.deepEqual(prepared.matchedPath, ['users', 'get-accounts']);
      assert.equal(prepared.options['format'], 'json');
    }
  );

  test('prepares the SDK request before opening a connection', async () => {
    const prepared = await commandLineCommands.prepare([
      'marketdata', 'get-order-book', '--instrument-id=uid', '--depth=5'
    ]);

    if (!isPreparedCommandName(prepared, 'market order-book')) {
      assert.fail(`Unexpected command '${prepared.name}'`);
    }

    assert.equal(prepared.metadata, 'sdk');
    assert.equal(prepared.payload.instrumentId, 'uid');
    assert.equal(prepared.payload.depth, 5);
  });

  test('rejects unconfirmed requests during preparation', async () => {
    await assert.rejects(
      commandLineCommands.prepare(['sandbox', 'account', 'open']),
      /Expected '--confirm'/
    );
  });

  test('rejects an invalid date before acquiring any credentials', async () => {
    await assert.rejects(
      commandLineCommands.prepare([
        'instrument', 'dividends', '--instrument-id=uid',
        '--from=invalid', '--to=2026-01-01T00:00:00Z'
      ]),
      /Expected '--from' as date-time/
    );
  });

  test('runs a command through the native registry', async () => {
    const output = await commandLineCommands.runFromArgs(
      ['version'],
      undefined
    );

    if (typeof output !== 'string') {
      throw new Error('Expected version command output as string');
    }

    assert.equal(output, renderVersionInfo());
  });

  test('runs a help command through the native registry', async () => {
    const output = await commandLineCommands.runFromArgs(
      ['help', 'version'],
      undefined
    );

    if (typeof output !== 'string') {
      throw new Error('Expected help command output as string');
    }

    assert.match(output, /version - Show package version/);
  });

  test('passes named options to command-line definitions', async () => {
    await assert.rejects(
      async () => {
        await commandLineCommands.runFromArgs(
          ['account', 'list', '--format=xml'],
          undefined
        );
      },
      /Expected '--format' as one of: json, table/
    );
  });

  test('keeps compatibility command paths executable', async () => {
    for (
      const path of [
        ['account', 'get-accounts'],
        ['users', 'get-accounts']
      ]
    ) {
      await assert.rejects(
        async () => {
          await commandLineCommands.runFromArgs(
            [...path, '--format=xml'],
            undefined
          );
        },
        /Expected '--format' as one of: json, table/
      );
    }
  });

  test('throws for unknown command', () => {
    assert.throws(
      () => commandLineCommands.resolve(['unknown-command']),
      /Unknown command/
    );
  });

  test('rejects an unknown action in a known domain', () => {
    assert.throws(
      () => commandLineCommands.resolve(['operation', 'unknown-action']),
      /Unknown command: operation unknown-action/
    );
  });
});

describe('resolveCommandWarnings', () => {
  test('warns when the deprecated figi option was explicitly provided', () => {
    assert.deepEqual(
      resolveCommandWarnings('instrument future margin', { figi: true }),
      ["Warning: '--figi' is deprecated for this command; use '--instrument-id' instead.\n"]
    );
  });

  test('does not warn for options that were not explicitly provided', () => {
    for (const provided of [{}, { figi: false }, { 'instrument-id': true }] as const) {
      assert.deepEqual(resolveCommandWarnings('instrument future margin', provided), []);
    }
  });

  test('does not warn for commands outside the deprecation policy', () => {
    assert.deepEqual(resolveCommandWarnings('account list', { figi: true }), []);
  });
});
