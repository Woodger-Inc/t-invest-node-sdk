import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { GetCountriesRequest, GetCountriesResponse } from '../../../generated/instruments';
import { countriesCommand } from './cli';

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

describe('countriesCommand', () => {
  test('calls getCountries', async () => {
    let receivedRequest: GetCountriesRequest | undefined;
    let getCountriesCalls = 0;
    const run = createCommandRunner(countriesCommand, () => {
      return {
        instruments: {
          async getCountries(request) {
            receivedRequest = request;
            getCountriesCalls += 1;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'country',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.equal(getCountriesCalls, 1);
    assert.deepEqual(receivedRequest, {});

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'alfaTwo' in row);
    assert.equal(row.alfaTwo, 'RU');
  });
});
