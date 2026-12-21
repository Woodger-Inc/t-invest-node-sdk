import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  InstrumentIdType,
  type BondResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { bondCommand } from './cli';

function bondResponse(overrides: Partial<BondResponse> = {}): BondResponse {
  return {
    instrument: undefined,
    ...overrides
  } as BondResponse;
}

describe('bondCommand', () => {
  test('calls bondBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(bondCommand, () => {
      return {
        instruments: {
          async bondBy(request) {
            receivedRequest = request;

            return bondResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'bond',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=SU26238RMFS4',
        '--id-type=ticker',
        '--class-code=TQOB',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'SU26238RMFS4',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'TQOB'
    });
    assert.equal(JSON.parse(output), null);
  });
});
