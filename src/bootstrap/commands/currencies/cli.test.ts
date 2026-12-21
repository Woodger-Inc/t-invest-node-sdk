import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { type CurrenciesResponse, type InstrumentsRequest } from '../../../generated/instruments';
import { currenciesCommand } from './cli';

function response(overrides: Partial<CurrenciesResponse> = {}): CurrenciesResponse {
  return {
    instruments: [],
    ...overrides
  } as CurrenciesResponse;
}

describe('currenciesCommand', () => {
  test('calls currencies', async () => {
    let receivedRequest: InstrumentsRequest | undefined;
    const run = createCommandRunner(currenciesCommand, () => {
      return {
        instruments: {
          async currencies(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'currency',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--instrument-status=all',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      instrumentStatus: InstrumentStatus.INSTRUMENT_STATUS_ALL
    });
    assert.deepEqual(JSON.parse(output), []);
  });
});
