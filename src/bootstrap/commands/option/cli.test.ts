import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  InstrumentIdType,
  type InstrumentRequest,
  type OptionResponse
} from '../../../generated/instruments';
import { optionCommand } from './cli';

function optionResponse(overrides: Partial<OptionResponse> = {}): OptionResponse {
  return {
    instrument: undefined,
    ...overrides
  } as OptionResponse;
}

describe('optionCommand', () => {
  test('calls optionBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(optionCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async optionBy(request) {
            receivedRequest = request;

            return optionResponse();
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
        'option',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=OPTIONTICKER',
        '--id-type=ticker',
        '--class-code=SPBOPT',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      id: 'OPTIONTICKER',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'SPBOPT'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
