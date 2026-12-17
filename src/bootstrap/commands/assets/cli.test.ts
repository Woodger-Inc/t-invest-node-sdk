import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import { InstrumentType } from '../../../generated/common';
import type { AssetsRequest, AssetsResponse } from '../../../generated/instruments';
import { assetsCommand, createAssetsRequest } from './cli';

function response(overrides: Partial<AssetsResponse> = {}): AssetsResponse {
  return {
    assets: [],
    ...overrides
  } as AssetsResponse;
}

describe('assets/cli', () => {
  describe('createAssetsRequest', () => {
    test('returns generated getAssets request', () => {
      const request = createAssetsRequest({ 'instrument-type': 'share' });

      assert.deepEqual(request, {
        instrumentType: InstrumentType.INSTRUMENT_TYPE_SHARE
      });
    });

    test('maps unspecified, bond, and clearing certificate types', () => {
      const cases = [
        ['unspecified', InstrumentType.INSTRUMENT_TYPE_UNSPECIFIED],
        ['bond', InstrumentType.INSTRUMENT_TYPE_BOND],
        [
          'clearing-certificate',
          InstrumentType.INSTRUMENT_TYPE_CLEARING_CERTIFICATE
        ]
      ] as const;

      for (const [instrumentType, expected] of cases) {
        assert.deepEqual(
          createAssetsRequest({
            'instrument-type': instrumentType
          }),
          {
            instrumentType: expected
          }
        );
      }
    });
  });

  describe('assetsCommand', () => {
    test('calls getAssets and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: AssetsRequest | undefined;
      let closeCalls = 0;
      const run = createCommandRunner(assetsCommand, (options) => {
        receivedOptions = options;

        return {
          instruments: {
            async getAssets(request) {
              receivedRequest = request;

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
          'asset',
          'list',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-type=share',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.deepEqual(receivedRequest, {
        instrumentType: InstrumentType.INSTRUMENT_TYPE_SHARE
      });
      assert.equal(closeCalls, 1);
      assert.deepEqual(JSON.parse(output), []);
    });
  });
});
