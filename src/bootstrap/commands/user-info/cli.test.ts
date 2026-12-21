import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { GetInfoResponse } from '../../../generated/users';
import { userInfoCommand } from './cli';

function response(overrides: Partial<GetInfoResponse> = {}): GetInfoResponse {
  return {
    premStatus: true,
    qualStatus: false,
    qualifiedForWorkWith: ['shares', 'bonds'],
    tariff: 'premium',
    ...overrides
  } as GetInfoResponse;
}

describe('userInfoCommand', () => {
  test('calls getInfo', async () => {
    let receivedRequest: Record<string, never> | undefined;
    let getInfoCalls = 0;
    const run = createCommandRunner(userInfoCommand, () => {
      return {
        users: {
          async getInfo(request) {
            receivedRequest = request;
            getInfoCalls += 1;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'account',
        'info',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.equal(getInfoCalls, 1);
    assert.deepEqual(receivedRequest, {});
    assert.equal(JSON.parse(output).tariff, 'premium');
  });
});
