import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { GetCountriesRequest, GetCountriesResponse } from '../../../generated/instruments';
import { createCountriesCommand } from './cli';

function response(overrides: Partial<GetCountriesResponse> = {}): GetCountriesResponse {
  return {
    countries: [
      {
        alfaTwo: 'RU',
        alfaThree: 'RUS',
        name: 'Russian Federation',
        nameBrief: 'Russia'
      }
    ],
    ...overrides
  } as GetCountriesResponse;
}

describe('createCountriesCommand', () => {
  test('calls getCountries and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: GetCountriesRequest | undefined;
    let getCountriesCalls = 0;
    let closeCalls = 0;
    const command = createCountriesCommand((options) => {
      receivedOptions = options;

      return {
        instruments: {
          async getCountries(request) {
            receivedRequest = request;
            getCountriesCalls += 1;

            return response();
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
        'country',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(getCountriesCalls, 1);
    assert.deepEqual(receivedRequest, {});
    assert.equal(closeCalls, 1);

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'alfaTwo' in row);
    assert.equal(row.alfaTwo, 'RU');
  });
});
