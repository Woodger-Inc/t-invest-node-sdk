import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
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
  test('calls optionBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(optionCommand, () => {
      return {
        instruments: {
          async optionBy(request) {
            receivedRequest = request;

            return optionResponse();
          }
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

    assert.deepEqual(receivedRequest, {
      id: 'OPTIONTICKER',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'SPBOPT'
    });
    assert.equal(JSON.parse(output), null);
  });
});
