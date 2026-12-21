import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  InstrumentIdType,
  type FutureResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { futureCommand } from './cli';

function futureResponse(overrides: Partial<FutureResponse> = {}): FutureResponse {
  return {
    instrument: undefined,
    ...overrides
  } as FutureResponse;
}

describe('futureCommand', () => {
  test('calls futureBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(futureCommand, () => {
      return {
        instruments: {
          async futureBy(request) {
            receivedRequest = request;

            return futureResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'future',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=SiM6',
        '--id-type=ticker',
        '--class-code=SPBFUT',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'SiM6',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'SPBFUT'
    });
    assert.equal(JSON.parse(output), null);
  });
});
