import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { GetUserTariffResponse } from '../../../generated/users';
import { userTariffCommand } from './cli';

function response(overrides: Partial<GetUserTariffResponse> = {}): GetUserTariffResponse {
  return {
    unaryLimits: [
      {
        limitPerMinute: 900,
        limitPerSecond: 15,
        methods: ['OrdersService/PostOrder']
      }
    ],
    streamLimits: [
      {
        limit: 10,
        streams: ['MarketDataStreamService/MarketDataStream'],
        open: 2
      }
    ],
    ...overrides
  };
}

describe('userTariffCommand', () => {
  test('prints both rate-limit windows from getUserTariff', async () => {
    let receivedRequest: Record<string, never> | undefined;
    let getUserTariffCalls = 0;
    const run = createCommandRunner(userTariffCommand, () => {
      return {
        users: {
          async getUserTariff(request) {
            receivedRequest = request;
            getUserTariffCalls += 1;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'account',
        'tariff',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.equal(getUserTariffCalls, 1);
    assert.deepEqual(receivedRequest, {});
    assert.deepEqual(JSON.parse(output).unaryLimits, [{
      limitPerMinute: 900,
      limitPerSecond: 15,
      methods: ['OrdersService/PostOrder']
    }]);
  });
});
