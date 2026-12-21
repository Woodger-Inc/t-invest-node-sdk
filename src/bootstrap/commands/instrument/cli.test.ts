import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  InstrumentIdType,
  type InstrumentRequest,
  type InstrumentResponse
} from '../../../generated/instruments';
import { instrumentCommand } from './cli';

function instrumentResponse(overrides: Partial<InstrumentResponse> = {}): InstrumentResponse {
  return {
    instrument: undefined,
    ...overrides
  } as InstrumentResponse;
}

describe('instrumentCommand', () => {
  test('calls getInstrumentBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(instrumentCommand, () => {
      return {
        instruments: {
          async getInstrumentBy(request) {
            receivedRequest = request;

            return instrumentResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=TCSG',
        '--id-type=ticker',
        '--class-code=TQBR',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'TCSG',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQBR'
    });
    assert.equal(JSON.parse(output), null);
  });
});
