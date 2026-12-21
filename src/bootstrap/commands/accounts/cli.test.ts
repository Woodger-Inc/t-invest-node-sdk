import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { AccessLevel, AccountStatus, AccountType, type Account } from '../../../generated/users';
import { accountsCommand } from './cli';

function account(overrides: Partial<Account> = {}): Account {
  return {
    id: 'account-id',
    name: 'Main account',
    type: AccountType.ACCOUNT_TYPE_TINKOFF,
    status: AccountStatus.ACCOUNT_STATUS_OPEN,
    openedDate: new Date('2026-06-19T00:00:00.000Z'),
    closedDate: undefined,
    accessLevel: AccessLevel.ACCOUNT_ACCESS_LEVEL_FULL_ACCESS,
    ...overrides
  } as Account;
}

describe('accountsCommand', () => {
  test('calls getAccounts', async () => {
    let getAccountsCalls = 0;
    const run = createCommandRunner(accountsCommand, () => {
      return {
        users: {
          async getAccounts() {
            getAccountsCalls += 1;

            return {
              accounts: [account()]
            };
          }
        }
      };
    });

    const output = await run(
      [
        'account',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.equal(getAccountsCalls, 1);

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'id' in row);
    assert.equal(row.id, 'account-id');
  });
});
