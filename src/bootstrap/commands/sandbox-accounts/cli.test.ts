import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  AccessLevel,
  AccountStatus,
  AccountType,
  type Account,
  type GetAccountsRequest
} from '../../../generated/users';
import { createSandboxAccountsCommand } from './cli';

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

describe('createSandboxAccountsCommand', () => {
  test('calls getSandboxAccounts and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: GetAccountsRequest | undefined;
    let closeCalls = 0;
    const command = createSandboxAccountsCommand((options) => {
      receivedOptions = options;

      return {
        sandbox: {
          async getSandboxAccounts(request) {
            receivedRequest = request;

            return {
              accounts: [account()]
            };
          }
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await commandFacade.run(
      command,
      [
        'sandbox',
        'account',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {});
    assert.equal(closeCalls, 1);

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'id' in row);
    assert.equal(row.id, 'sandbox-account-id');
  });

  test('closes sdk when getSandboxAccounts rejects', async () => {
    let closeCalls = 0;
    const command = createSandboxAccountsCommand(() => ({
      sandbox: {
        async getSandboxAccounts() {
          throw new Error('api failed');
        }
      },
      close() {
        closeCalls += 1;
      }
    }));

    await assert.rejects(
      () =>
        commandFacade.run(
          command,
          [
            'sandbox',
            'account',
            'list',
            '--token=token',
            '--endpoint=localhost:50051'
          ],
          undefined
        ),
      /api failed/
    );

    assert.equal(closeCalls, 1);
  });
});
