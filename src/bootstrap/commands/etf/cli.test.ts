import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  InstrumentIdType,
  type EtfResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { etfCommand } from './cli';

function etfResponse(overrides: Partial<EtfResponse> = {}): EtfResponse {
  return {
    instrument: undefined,
    ...overrides
  } as EtfResponse;
}

describe('etfCommand', () => {
  test('calls etfBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(etfCommand, () => {
      return {
        instruments: {
          async etfBy(request) {
            receivedRequest = request;

            return etfResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'etf',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=TMOS',
        '--id-type=ticker',
        '--class-code=TQTF',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'TMOS',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQTF'
    });
    assert.equal(JSON.parse(output), null);
  });
});
