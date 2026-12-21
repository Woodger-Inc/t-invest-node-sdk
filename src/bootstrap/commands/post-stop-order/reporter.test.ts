import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { testJsonReport } from '../reporter.test.contract';
import { createPostStopOrderReport, formatPostStopOrderReport } from './reporter';

describe('post-stop-order/reporter', () => {
  describe('createPostStopOrderReport', () => {
    test(
      'maps generated post stop order response to stable report values',
      () => {
        assert.deepEqual(
          createPostStopOrderReport({
            stopOrderId: 'stop-order-id',
            orderRequestId: '',
            responseMetadata: undefined
          }),
          {
            stopOrderId: 'stop-order-id'
          }
        );
      }
    );
  });

  describe('formatPostStopOrderReport', () => {
    test('formats report as table', () => {
      const output = formatPostStopOrderReport({
        stopOrderId: 'stop-order-id'
      }, 'table');

      assert.match(output, /^stopOrderId/m);
      assert.match(output, /stop-order-id/);
    });

    testJsonReport(formatPostStopOrderReport, () => ({
      stopOrderId: 'stop-order-id'
    }));
  });
});
