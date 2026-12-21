import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { type BondsResponse, type InstrumentsRequest } from '../../../generated/instruments';
import { bondsCommand } from './cli';

function response(overrides: Partial<BondsResponse> = {}): BondsResponse {
  return {
    instruments: [],
    ...overrides
  } as BondsResponse;
}

describe('bondsCommand', () => {
  test('calls bonds', async () => {
    let receivedRequest: InstrumentsRequest | undefined;
    const run = createCommandRunner(bondsCommand, () => {
      return {
        instruments: {
          async bonds(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'bond',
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
