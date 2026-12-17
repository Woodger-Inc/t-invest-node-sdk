import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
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
  test('calls futureBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const run = createCommandRunner(futureCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async futureBy(request) {
            receivedRequest = request;

            return futureResponse();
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

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      id: 'SiM6',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'SPBFUT'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
