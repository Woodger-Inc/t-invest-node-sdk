import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  AccessLevel,
  AccountStatus,
  AccountType,
  type Account,
  type GetAccountsRequest
} from '../../../generated/users';
import { sandboxAccountsCommand } from './cli';

function account(overrides: Partial<Account> = {}): Account {
  return {
    id: 'sandbox-account-id',
    name: 'Sandbox account',
    type: AccountType.ACCOUNT_TYPE_TINKOFF,
    status: AccountStatus.ACCOUNT_STATUS_OPEN,
    openedDate: new Date('2026-06-19T00:00:00.000Z'),
    closedDate: undefined,
    accessLevel: AccessLevel.ACCOUNT_ACCESS_LEVEL_FULL_ACCESS,
    ...overrides
  } as Account;
}

describe('sandboxAccountsCommand', () => {
  test('calls getSandboxAccounts', async () => {
    let receivedRequest: GetAccountsRequest | undefined;
    const run = createCommandRunner(sandboxAccountsCommand, () => {
      return {
        sandbox: {
          async getSandboxAccounts(request) {
            receivedRequest = request;

            return {
              accounts: [account()]
            };
          }
        }
      };
    });

    const output = await run(
      [
        'sandbox',
        'account',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {});

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'id' in row);
    assert.equal(row.id, 'sandbox-account-id');
  });

  test('propagates getSandboxAccounts failures', async () => {
    const run = createCommandRunner(sandboxAccountsCommand, () => ({
      sandbox: {
        async getSandboxAccounts() {
          throw new Error('api failed');
        }
      }
    }));

    await assert.rejects(
      () =>
        run(
          [
            'sandbox',
            'account',
            'list',
            '--token=token',
            '--endpoint=localhost:50051'
          ]
        ),
      /api failed/
    );
  });
});
