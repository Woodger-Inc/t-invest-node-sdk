import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  InstrumentIdType,
  type CurrencyResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { createCurrencyCommand } from './cli';

function currencyResponse(
  overrides: Partial<CurrencyResponse> = {}
): CurrencyResponse {
  return {
    instrument: undefined,
    ...overrides
  } as CurrencyResponse;
}

describe('createCurrencyCommand', () => {
  test('calls currencyBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: InstrumentRequest | undefined;
    let closeCalls = 0;
    const command = createCurrencyCommand((options) => {
      receivedOptions = options;

      return {
        instruments: {
          async currencyBy(request) {
            receivedRequest = request;

            return currencyResponse();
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
        'currency',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=USD000UTSTOM',
        '--id-type=ticker',
        '--class-code=CETS',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      id: 'USD000UTSTOM',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'CETS'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output), null);
  });
});
