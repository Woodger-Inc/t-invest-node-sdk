import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import type { BrokerReportRequest, BrokerReportResponse } from '../../../generated/operations';
import { brokerReportCommand, createBrokerReportRequest } from './cli';

function response(overrides: Partial<BrokerReportResponse> = {}): BrokerReportResponse {
  return {
    generateBrokerReportResponse: undefined,
    getBrokerReportResponse: undefined,
    ...overrides
  } as BrokerReportResponse;
}

describe('broker-report/cli', () => {
  describe('createBrokerReportRequest', () => {
    test('returns generated generateBrokerReport request', () => {
      const request = createBrokerReportRequest({
        'account-id': '2000000000',
        from: '2026-06-01T00:00:00.000Z',
        to: '2026-06-19T00:00:00.000Z'
      });

      assert.deepEqual(request, {
        generateBrokerReportRequest: {
          accountId: '2000000000',
          from: new Date('2026-06-01T00:00:00.000Z'),
          to: new Date('2026-06-19T00:00:00.000Z')
        },
        getBrokerReportRequest: undefined
      });
    });

    test('returns generated getBrokerReport request', () => {
      const request = createBrokerReportRequest({
        'task-id': 'task-id',
        page: '2'
      });

      assert.deepEqual(request, {
        generateBrokerReportRequest: undefined,
        getBrokerReportRequest: {
          taskId: 'task-id',
          page: 2
        }
      });
    });
  });

  describe('brokerReportCommand', () => {
    test('calls getBrokerReport', async () => {
      let receivedRequest: BrokerReportRequest | undefined;
      const run = createCommandRunner(brokerReportCommand, () => {
        return {
          operations: {
            async getBrokerReport(request) {
              receivedRequest = request;

              return response({
                generateBrokerReportResponse: {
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
          'broker-report',
          '--token=token',
          '--endpoint=localhost:50051',
          '--account-id=2000000000',
          '--from=2026-06-01T00:00:00.000Z',
          '--to=2026-06-19T00:00:00.000Z',
          '--format=json'
        ]
      );

      assert.deepEqual(receivedRequest, {
        generateBrokerReportRequest: {
          accountId: '2000000000',
          from: new Date('2026-06-01T00:00:00.000Z'),
          to: new Date('2026-06-19T00:00:00.000Z')
        },
        getBrokerReportRequest: undefined
      });
      assert.equal(JSON.parse(output).taskId, 'task-id');
    });
  });
});
