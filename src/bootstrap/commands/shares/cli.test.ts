import { InstrumentStatus } from '../../../generated/common';
import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import { type InstrumentsRequest, type SharesResponse } from '../../../generated/instruments';
import { sharesCommand } from './cli';

function response(overrides: Partial<SharesResponse> = {}): SharesResponse {
  return {
    instruments: [],
    ...overrides
  } as SharesResponse;
}

describe('sharesCommand', () => {
  test('calls shares and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentsRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(sharesCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async shares(request) {
            receivedRequest = request;

            return response();
          }
        },
        close() {
          closeCalls += 1;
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

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      instrumentStatus: InstrumentStatus.INSTRUMENT_STATUS_ALL
    });
    assert.equal(closeCalls, 1);
    assert.deepEqual(JSON.parse(output), []);
  });
});
