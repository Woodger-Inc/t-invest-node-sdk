import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { Brand, GetBrandRequest } from '../../../generated/instruments';
import { brandCommand } from './cli';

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

describe('brandCommand', () => {
  test('calls getBrandBy and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: GetBrandRequest | undefined;
    let getBrandByCalls = 0;
    let closeCalls = 0;
    const run = createCommandRunner(brandCommand, (options) => {
      receivedOptions = options;

      return {
        instruments: {
          async getBrandBy(request) {
            receivedRequest = request;
            getBrandByCalls += 1;

            return brand();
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
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=brand-uid',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(getBrandByCalls, 1);
    assert.deepEqual(receivedRequest, {
      id: 'brand-uid'
    });
    assert.equal(closeCalls, 1);
    assert.equal(JSON.parse(output).uid, 'brand-uid');
  });
});
