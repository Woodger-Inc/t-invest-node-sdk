import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  InstrumentIdType,
  type EtfResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { createEtfCommand } from './cli';

function etfResponse(overrides: Partial<EtfResponse> = {}): EtfResponse {
  return {
    instrument: undefined,
    ...overrides
  } as EtfResponse;
}

describe('createEtfCommand', () => {
  test('calls etfBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const command = createEtfCommand((options) => {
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

    const output = await commandFacade.run(
      command,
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
      ],
      undefined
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
