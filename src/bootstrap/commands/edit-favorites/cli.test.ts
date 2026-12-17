import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import { InstrumentType } from '../../../generated/common';
import {
  EditFavoritesActionType,
  EditFavoritesRequest,
  type EditFavoritesResponse
} from '../../../generated/instruments';
import { editFavoritesCommand, createEditFavoritesRequest } from './cli';

function editFavoritesResponse(): EditFavoritesResponse {
  return {
    favoriteInstruments: [
      {
        figi: 'BBG00QPYJ5H0',
        ticker: 'TCSG',
        classCode: 'TQBR',
        isin: 'RU000A107UL4',
        name: 'TCS Group',
        uid: 'instrument-uid',
        instrumentType: 'share',
        otcFlag: false,
        apiTradeAvailableFlag: true,
        instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE
      }
    ]
  };
}

describe('edit-favorites/cli', () => {
  describe('createEditFavoritesRequest', () => {
    test('returns generated editFavorites request', () => {
      const request = createEditFavoritesRequest({
        'instrument-id': 'figi-1,figi-2',
        action: 'add'
      });

      assert.deepEqual(request, {
        instruments: [
          { figi: undefined, instrumentId: 'figi-1' },
          { figi: undefined, instrumentId: 'figi-2' }
        ],
        actionType: EditFavoritesActionType.EDIT_FAVORITES_ACTION_TYPE_ADD,
        groupId: undefined
      });
      assert.doesNotMatch(
        JSON.stringify(EditFavoritesRequest.toJSON(request)),
        /"figi":/
      );
    });
  });

  describe('editFavoritesCommand', () => {
    test('requires explicit confirmation before creating sdk', async () => {
      let sdkCreated = false;
      const run = createCommandRunner(editFavoritesCommand, () => {
        sdkCreated = true;
        throw new Error('must not create sdk');
      });

      await assert.rejects(
        () =>
          run(
            [
              'instrument',
              'favorite',
              'edit',
              '--instrument-id=figi-1',
              '--action=add'
            ]
          ),
        /Expected '--confirm' to execute side-effect command/
      );
      assert.equal(sdkCreated, false);
    });

    test('calls editFavorites and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: EditFavoritesRequest | undefined;
      let closeCalls = 0;
      const run = createCommandRunner(editFavoritesCommand, (options) => {
        receivedOptions = options;

        return {
          instruments: {
            async editFavorites(request) {
              receivedRequest = request;

              return editFavoritesResponse();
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
          'favorite',
          'edit',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BBG00QPYJ5H0',
          '--action=add',
          '--confirm',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.deepEqual(receivedRequest, {
        instruments: [
          {
            figi: undefined,
            instrumentId: 'BBG00QPYJ5H0'
          }
        ],
        actionType: EditFavoritesActionType.EDIT_FAVORITES_ACTION_TYPE_ADD,
        groupId: undefined
      });
      assert.equal(closeCalls, 1);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'ticker' in row);
      assert.equal(row.ticker, 'TCSG');
    });
  });
});
