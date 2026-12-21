import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { type FuturesResponse, type InstrumentsRequest } from '../../../generated/instruments';
import { futuresCommand } from './cli';

function response(overrides: Partial<FuturesResponse> = {}): FuturesResponse {
  return {
    instruments: [],
    ...overrides
  } as FuturesResponse;
}

describe('futuresCommand', () => {
  test('calls futures', async () => {
    let receivedRequest: InstrumentsRequest | undefined;
    const run = createCommandRunner(futuresCommand, () => {
      return {
        instruments: {
          async futures(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'future',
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
