import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type {
  GetDividendsForeignIssuerRequest,
  GetDividendsForeignIssuerResponse
} from '../../../generated/operations';
import { dividendsForeignIssuerCommand, createDividendsForeignIssuerRequest } from './cli';

function response(
  overrides: Partial<GetDividendsForeignIssuerResponse> = {}
): GetDividendsForeignIssuerResponse {
  return {
    generateDivForeignIssuerReportResponse: undefined,
    divForeignIssuerReport: undefined,
    ...overrides
  } as GetDividendsForeignIssuerResponse;
}

describe('dividends-foreign-issuer/cli', () => {
  describe('createDividendsForeignIssuerRequest', () => {
    test('returns generated generateDivForeignIssuerReport request', () => {
      const request = createDividendsForeignIssuerRequest({
        'account-id': '2000000000',
        from: '2026-01-01T00:00:00.000Z',
        to: '2026-12-31T00:00:00.000Z'
      });

      assert.deepEqual(request, {
        generateDivForeignIssuerReport: {
          accountId: '2000000000',
          from: new Date('2026-01-01T00:00:00.000Z'),
          to: new Date('2026-12-31T00:00:00.000Z')
        },
        getDivForeignIssuerReport: undefined
      });
    });

    test('returns generated getDivForeignIssuerReport request', () => {
      const request = createDividendsForeignIssuerRequest({
        'task-id': 'task-id',
        page: '2'
      });

      assert.deepEqual(request, {
        generateDivForeignIssuerReport: undefined,
        getDivForeignIssuerReport: {
          taskId: 'task-id',
          page: 2
        }
      });
    });
  });

  describe('dividendsForeignIssuerCommand', () => {
    test('calls getDividendsForeignIssuer', async () => {
      let receivedRequest: GetDividendsForeignIssuerRequest | undefined;
      const run = createCommandRunner(dividendsForeignIssuerCommand, () => {
        return {
          operations: {
            async getDividendsForeignIssuer(request) {
              receivedRequest = request;

              return response({
                generateDivForeignIssuerReportResponse: {
                  taskId: 'task-id'
                }
              });
            }
          }
        };
      });

      const output = await run(
        [
          'operation',
          'foreign-dividends-report',
          '--token=token',
          '--endpoint=localhost:50051',
          '--account-id=2000000000',
          '--from=2026-01-01T00:00:00.000Z',
          '--to=2026-12-31T00:00:00.000Z',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest, {
        generateDivForeignIssuerReport: {
          accountId: '2000000000',
          from: new Date('2026-01-01T00:00:00.000Z'),
          to: new Date('2026-12-31T00:00:00.000Z')
        },
        getDivForeignIssuerReport: undefined
      });
      assert.equal(JSON.parse(output).taskId, 'task-id');
    });
  });
});
