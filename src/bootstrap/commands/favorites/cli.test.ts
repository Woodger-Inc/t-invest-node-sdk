import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { InstrumentType } from '../../../generated/common';
import type { GetFavoritesRequest, GetFavoritesResponse } from '../../../generated/instruments';
import { favoritesCommand } from './cli';

function response(overrides: Partial<GetFavoritesResponse> = {}): GetFavoritesResponse {
  return {
    favoriteInstruments: [
      {
        figi: 'BBG00QPYJ5H0',
        ticker: 'TCSG',
        classCode: 'TQBR',
        isin: 'RU000A107UL4',
        instrumentType: 'share',
        otcFlag: false,
        apiTradeAvailableFlag: true,
        instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE
      }
    ],
    ...overrides
  } as GetFavoritesResponse;
}

describe('favoritesCommand', () => {
  test('calls getFavorites', async () => {
    let receivedRequest: GetFavoritesRequest | undefined;
    let getFavoritesCalls = 0;
    const run = createCommandRunner(favoritesCommand, () => {
      return {
        instruments: {
          async getFavorites(request) {
            receivedRequest = request;
            getFavoritesCalls += 1;

            return response();
          }
        }
      };
    });

    const output = await run(
      [
        'instrument',
        'favorite',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--format=json'
      ]
    );

    assert.equal(getFavoritesCalls, 1);
    assert.deepEqual(receivedRequest, {});

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'ticker' in row);
    assert.equal(row.ticker, 'TCSG');
  });
});
