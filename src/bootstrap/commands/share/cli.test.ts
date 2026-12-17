import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  InstrumentIdType,
  type InstrumentRequest,
  type ShareResponse
} from '../../../generated/instruments';
import { shareCommand } from './cli';

function shareResponse(overrides: Partial<ShareResponse> = {}): ShareResponse {
  return {
    instrument: undefined,
    ...overrides
  } as ShareResponse;
}

describe('shareCommand', () => {
  test('calls shareBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(shareCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async shareBy(request) {
            receivedRequest = request;

            return shareResponse();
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
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=SBER',
        '--id-type=ticker',
        '--class-code=TQBR',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      id: 'SBER',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQBR'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
