import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { type InstrumentsRequest, type SharesResponse } from '../../../generated/instruments';
import { sharesCommand } from './cli';

function response(overrides: Partial<SharesResponse> = {}): SharesResponse {
  return {
    instruments: [],
    ...overrides
  } as SharesResponse;
}

describe('sharesCommand', () => {
  test('calls shares', async () => {
    let receivedRequest: InstrumentsRequest | undefined;
    const run = createCommandRunner(sharesCommand, () => {
      return {
        instruments: {
          async shares(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'share',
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
