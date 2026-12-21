import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import {
  InstrumentIdType,
  type CurrencyResponse,
  type InstrumentRequest
} from '../../../generated/instruments';
import { currencyCommand } from './cli';

function currencyResponse(overrides: Partial<CurrencyResponse> = {}): CurrencyResponse {
  return {
    instrument: undefined,
    ...overrides
  } as CurrencyResponse;
}

describe('currencyCommand', () => {
  test('calls currencyBy', async () => {
    let receivedRequest: InstrumentRequest | undefined;
    const run = createCommandRunner(currencyCommand, () => {
      return {
        instruments: {
          async currencyBy(request) {
            receivedRequest = request;

            return currencyResponse();
          }
        }
      };
    });

    const output = await run(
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
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'USD000UTSTOM',
      idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
      classCode: 'CETS'
    });
    assert.equal(JSON.parse(output), null);
  });
});
