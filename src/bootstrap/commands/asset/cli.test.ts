import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { AssetRequest, AssetResponse } from '../../../generated/instruments';
import { assetCommand } from './cli';

function response(overrides: Partial<AssetResponse> = {}): AssetResponse {
  return {
    asset: undefined,
    ...overrides
  } as AssetResponse;
}

describe('assetCommand', () => {
  test('calls getAssetBy', async () => {
    let receivedRequest: AssetRequest | undefined;
    const run = createCommandRunner(assetCommand, () => {
      return {
        instruments: {
          async getAssetBy(request) {
            receivedRequest = request;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'asset',
        'show',
        '--token=token',
        '--endpoint=localhost:50051',
        '--id=asset-uid',
        '--format=json'
      ]
    );

    assert.deepEqual(receivedRequest, {
      id: 'asset-uid'
    });
    assert.equal(JSON.parse(output), null);
  });
});
