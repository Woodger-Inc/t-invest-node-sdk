import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type {
  Dividend,
  GetDividendsRequest,
  GetDividendsResponse
} from '../../../generated/instruments';
import { dividendsCommand, createDividendsRequest } from './cli';

function dividend(overrides: Partial<Dividend> = {}): Dividend {
  return {
    dividendNet: {
      currency: 'rub',
      units: 12,
      nano: 500_000_000
    },
    paymentDate: new Date('2026-02-01T00:00:00Z'),
    declaredDate: new Date('2026-01-01T00:00:00Z'),
    lastBuyDate: new Date('2026-01-20T00:00:00Z'),
    dividendType: 'Regular Cash',
    recordDate: new Date('2026-01-22T00:00:00Z'),
    regularity: 'Annual',
    closePrice: {
      currency: 'rub',
      units: 100,
      nano: 250_000_000
    },
    yieldValue: {
      units: 5,
      nano: 125_000_000
    },
    createdAt: new Date('2026-01-03T00:00:00Z'),
    ...overrides
  } as Dividend;
}

function response(overrides: Partial<GetDividendsResponse> = {}): GetDividendsResponse {
  return {
    dividends: [dividend()],
    ...overrides
  } as GetDividendsResponse;
}

describe('dividends/cli', () => {
  describe('createDividendsRequest', () => {
    test('returns generated getDividends request', () => {
      const request = createDividendsRequest({
        'instrument-id': 'SHARE-FIGI',
        from: '2026-01-01T00:00:00Z',
        to: '2026-01-31T00:00:00Z'
      });

      assert.deepEqual(request, {
        figi: '',
        instrumentId: 'SHARE-FIGI',
        from: new Date('2026-01-01T00:00:00Z'),
        to: new Date('2026-01-31T00:00:00Z')
      });
    });

    test('rejects inverted date range', () => {
      assert.throws(
        () =>
          createDividendsRequest({
            figi: 'SHARE-FIGI',
            from: '2026-02-01T00:00:00Z',
            to: '2026-01-01T00:00:00Z'
          }),
        /Expected '--from' to be earlier than or equal to '--to'/
      );
    });
  });

  describe('dividendsCommand', () => {
    test('calls getDividends and closes sdk', async () => {
      let receivedOptions: TInvestOptions | undefined;
      let receivedRequest: GetDividendsRequest | undefined;
      let getDividendsCalls = 0;
      let closeCalls = 0;
      const run = createCommandRunner(dividendsCommand, (options) => {
        receivedOptions = options;

        return {
          instruments: {
            async getDividends(request) {
              receivedRequest = request;
              getDividendsCalls += 1;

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
          'dividends',
          '--token=token',
          '--endpoint=localhost:50051',
          '--instrument-id=SHARE-FIGI',
          '--from=2026-01-01T00:00:00Z',
          '--to=2026-01-31T00:00:00Z',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedOptions, {
        token: 'token',
        endpoint: 'localhost:50051'
      });
      assert.equal(getDividendsCalls, 1);
      assert.deepEqual(receivedRequest, {
        figi: '',
        instrumentId: 'SHARE-FIGI',
        from: new Date('2026-01-01T00:00:00Z'),
        to: new Date('2026-01-31T00:00:00Z')
      });
      assert.equal(closeCalls, 1);

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'dividendNet' in row);
      assert.deepEqual(row.dividendNet, {
        currency: 'rub',
        amount: '12.5'
      });
    });
  });
});
