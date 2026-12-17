import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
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
  test('calls getInstrumentBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(instrumentCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async getInstrumentBy(request) {
            receivedRequest = request;

            return instrumentResponse();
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
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=TCSG',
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
      id: 'TCSG',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQBR'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
