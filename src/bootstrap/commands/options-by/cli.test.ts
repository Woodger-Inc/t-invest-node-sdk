import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { FilterOptionsRequest, OptionsResponse } from '../../../generated/instruments';
import { optionsByCommand, createOptionsByRequest } from './cli';

function response(overrides: Partial<OptionsResponse> = {}): OptionsResponse {
  return {
    instruments: [],
    ...overrides
  } as OptionsResponse;
}

describe('options-by/cli', () => {
  describe('createOptionsByRequest', () => {
    test('returns generated optionsBy request', () => {
      const request = createOptionsByRequest({
        'basic-asset-uid': 'asset-uid'
      });

      assert.deepEqual(request, {
        basicAssetUid: 'asset-uid',
        basicAssetPositionUid: ''
      });
    });

    test('uses optional basic asset position uid', () => {
      const request = createOptionsByRequest({
        'basic-asset-uid': 'asset-uid',
        'basic-asset-position-uid': 'position-uid'
      });

      assert.deepEqual(request, {
        basicAssetUid: 'asset-uid',
        basicAssetPositionUid: 'position-uid'
      });
    });
  });

  describe('optionsByCommand', () => {
    test('calls optionsBy', async () => {
      let receivedRequest: FilterOptionsRequest | undefined;
      const run = createCommandRunner(optionsByCommand, () => {
        return {
          instruments: {
            async optionsBy(request) {
              receivedRequest = request;

              return response();
            }
          }
        };
      });

      const output = await run(
        [
          'instrument',
          'option',
          'list',
          '--token=token',
          '--endpoint=localhost:50051',
          '--basic-asset-uid=asset-uid',
          '--basic-asset-position-uid=position-uid',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest, {
        basicAssetUid: 'asset-uid',
        basicAssetPositionUid: 'position-uid'
      });
      assert.deepEqual(JSON.parse(output), []);
    });
  });
});
