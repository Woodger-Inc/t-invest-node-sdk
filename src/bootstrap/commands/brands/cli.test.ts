import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { Brand, GetBrandsRequest, GetBrandsResponse } from '../../../generated/instruments';
import { brandsCommand } from './cli';

function brand(overrides: Partial<Brand> = {}): Brand {
  return {
    uid: 'brand-uid',
    name: 'T-Bank',
    description: 'Banking services',
    info: 'Issuer brand',
    company: 'T-Bank PJSC',
    sector: 'Financials',
    countryOfRisk: 'RU',
    countryOfRiskName: 'Russia',
    ...overrides
  } as Brand;
}

function response(overrides: Partial<GetBrandsResponse> = {}): GetBrandsResponse {
  return {
    brands: [brand()],
    ...overrides
  } as GetBrandsResponse;
}

describe('brandsCommand', () => {
  test('calls getBrands and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: GetBrandsRequest | undefined;
    let getBrandsCalls = 0;
    let closeCalls = 0;
    const run = createCommandRunner(brandsCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async getBrands(request) {
            receivedRequest = request;
            getBrandsCalls += 1;

            return response();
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
        'brand',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(getBrandsCalls, 1);
    assert.deepEqual(receivedRequest, { paging: undefined });
    assert.equal(closeCalls, 1);

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'uid' in row);
    assert.equal(row.uid, 'brand-uid');
  });
});
