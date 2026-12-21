import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { type EtfsResponse, type InstrumentsRequest } from '../../../generated/instruments';
import { etfsCommand } from './cli';

function response(overrides: Partial<EtfsResponse> = {}): EtfsResponse {
  return {
    instruments: [],
    ...overrides
  } as EtfsResponse;
}

describe('etfsCommand', () => {
  test('calls etfs', async () => {
    let receivedRequest: InstrumentsRequest | undefined;
    const run = createCommandRunner(etfsCommand, () => {
      return {
        instruments: {
          async etfs(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'etf',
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
