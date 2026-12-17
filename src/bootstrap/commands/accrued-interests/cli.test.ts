import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  type AccruedInterest,
  GetAccruedInterestsRequest,
  type GetAccruedInterestsResponse
} from '../../../generated/instruments';
import { createAccruedInterestsCommand, createAccruedInterestsRequest } from './cli';

function accruedInterest(overrides: Partial<AccruedInterest> = {}): AccruedInterest {
  return {
    date: new Date('2026-01-02T03:04:05Z'),
    value: {
      units: 10,
      nano: 250_000_000
    },
    valuePercent: {
      units: 5,
      nano: 500_000_000
    },
    nominal: {
      units: 1000,
      nano: 0
    },
    ...overrides
  } as AccruedInterest;
}

function response(
  overrides: Partial<GetAccruedInterestsResponse> = {}
): GetAccruedInterestsResponse {
  return {
    accruedInterests: [accruedInterest()],
    ...overrides
  } as GetAccruedInterestsResponse;
}

describe('accrued-interests/cli', () => {
  describe('createAccruedInterestsRequest', () => {
    test('returns generated getAccruedInterests request', () => {
      const request = createAccruedInterestsRequest({
        'instrument-id': 'BOND-FIGI',
        from: '2026-01-01T00:00:00Z',
        to: '2026-01-31T00:00:00Z'
      });

      assert.deepEqual(request, {
        figi: '',
        instrumentId: 'BOND-FIGI',
        from: new Date('2026-01-01T00:00:00Z'),
        to: new Date('2026-01-31T00:00:00Z')
      });
      assert.doesNotMatch(
        JSON.stringify(GetAccruedInterestsRequest.toJSON(request)),
        /"figi":/
      );
    });

    test('rejects inverted date range', () => {
      assert.throws(
        () =>
          createAccruedInterestsRequest({
            figi: 'BOND-FIGI',
            from: '2026-02-01T00:00:00Z',
            to: '2026-01-01T00:00:00Z'
          }),
        /Expected '--from' to be earlier than or equal to '--to'/
      );
    });
  });

  describe('createAccruedInterestsCommand', () => {
    test('calls getAccruedInterests and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetAccruedInterestsRequest | undefined;
      let getAccruedInterestsCalls = 0;
      let closeCalls = 0;
      const command = createAccruedInterestsCommand((options) => {
        receivedOptions = options;

        return {
          instruments: {
            async getAccruedInterests(request) {
              receivedRequest = request;
              getAccruedInterestsCalls += 1;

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
          'bond',
          'accrued',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=BOND-FIGI',
          '--from=2026-01-01T00:00:00Z',
          '--to=2026-01-31T00:00:00Z',
          '--format=json'
        ],
        undefined
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.equal(getAccruedInterestsCalls, 1);
      assert.deepEqual(receivedRequest, {
        figi: '',
        instrumentId: 'BOND-FIGI',
        from: new Date('2026-01-01T00:00:00Z'),
        to: new Date('2026-01-31T00:00:00Z')
      });
      assert.equal(closeCalls, 1);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'value' in row);
      assert.equal(row.value, '10.25');
    });
  });
});
