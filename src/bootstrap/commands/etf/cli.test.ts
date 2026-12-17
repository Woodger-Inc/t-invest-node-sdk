import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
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
  test('calls etfBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(etfCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async etfBy(request) {
            receivedRequest = request;

            return etfResponse();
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

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      id: 'TMOS',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQTF'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
