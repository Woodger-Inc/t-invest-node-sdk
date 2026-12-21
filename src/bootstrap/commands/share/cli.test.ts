import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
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
  test('calls shareBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(shareCommand, () => {
      return {
        instruments: {
          async shareBy(request) {
            receivedRequest = request;

            return shareResponse();
          }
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

    assert.deepEqual(receivedRequest, {
      id: 'SBER',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQBR'
    });
    assert.equal(JSON.parse(output), null);
  });
});
