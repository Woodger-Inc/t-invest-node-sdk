import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { InstrumentType } from '../../../generated/common';
import type {
  FindInstrumentRequest,
  FindInstrumentResponse,
  InstrumentShort
} from '../../../generated/instruments';
import { findInstrumentCommand, createFindInstrumentRequest } from './cli';

function instrument(overrides: Partial<InstrumentShort> = {}): InstrumentShort {
  return {
    isin: 'RU000A107UL4',
    figi: 'BBG00QPYJ5H0',
    ticker: 'TCSG',
    classCode: 'TQBR',
    instrumentType: 'share',
    name: 'TCS Group',
    uid: 'instrument-uid',
    positionUid: 'position-uid',
    instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE,
    apiTradeAvailableFlag: true,
    forIisFlag: true,
    first1minCandleDate: new Date('2026-01-02T03:04:05Z'),
    first1dayCandleDate: new Date('2026-01-03T03:04:05Z'),
    forQualInvestorFlag: false,
    weekendFlag: false,
    blockedTcaFlag: false,
    ...overrides
  } as InstrumentShort;
}

function response(overrides: Partial<FindInstrumentResponse> = {}): FindInstrumentResponse {
  return {
    instruments: [instrument()],
    ...overrides
  } as FindInstrumentResponse;
}

describe('find-instrument/cli', () => {
  describe('createFindInstrumentRequest', () => {
    test('returns generated findInstrument request', () => {
      const request = createFindInstrumentRequest({
        query: 'TCSG',
        'instrument-kind': 'share',
        'api-trade-available': true
      });

      assert.deepEqual(request, {
        query: 'TCSG',
        instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE,
        apiTradeAvailableFlag: true
      });
    });

    test('maps unspecified, bond, and clearing certificate kinds', () => {
      const cases = [
        ['unspecified', InstrumentType.INSTRUMENT_TYPE_UNSPECIFIED],
        ['bond', InstrumentType.INSTRUMENT_TYPE_BOND],
        [
          'clearing-certificate',
          InstrumentType.INSTRUMENT_TYPE_CLEARING_CERTIFICATE
        ]
      ] as const;

      for (const [instrumentKind, expected] of cases) {
        assert.deepEqual(
          createFindInstrumentRequest({
            query: 'instrument',
            'instrument-kind': instrumentKind,
            'api-trade-available': false
          }),
          {
            query: 'instrument',
            instrumentKind: expected,
            apiTradeAvailableFlag: false
          }
        );
      }
    });
  });

  describe('findInstrumentCommand', () => {
    test('calls findInstrument', async () => {
      let receivedRequest: FindInstrumentRequest | undefined;
      let findInstrumentCalls = 0;
      const run = createCommandRunner(findInstrumentCommand, () => {
        return {
          instruments: {
            async findInstrument(request) {
              receivedRequest = request;
              findInstrumentCalls += 1;

              return response();
            }
          }
        };
      });

      const output = await run(
        [
          'instrument',
          'search',
          '--token=token',
          '--endpoint=localhost:50051',
          '--query=TCSG',
          '--instrument-kind=share',
          '--api-trade-available',
          '--format=json'
        ]
      );

      assert.equal(findInstrumentCalls, 1);
      assert.deepEqual(receivedRequest, {
        query: 'TCSG',
        instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE,
        apiTradeAvailableFlag: true
      });

      const rows: unknown = JSON.parse(output);

      assert.ok(Array.isArray(rows));

      const row: unknown = rows[0];

      assert.ok(typeof row === 'object' && row !== null && 'ticker' in row);
      assert.equal(row.ticker, 'TCSG');
    });
  });
});
