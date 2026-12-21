import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { testJsonReport } from '../reporter.test.contract';
import { createCancelOrderReport, formatCancelOrderReport } from './reporter';

describe('cancel-order/reporter', () => {
  describe('createCancelOrderReport', () => {
    test('maps generated cancel order response to stable report values', () => {
      const report = createCancelOrderReport({
        time: new Date('2026-06-19T10:00:00.000Z'),
        responseMetadata: undefined
      });

      assert.deepEqual(report, {
        time: '2026-06-19T10:00:00.000Z'
      });
    });
  });

  describe('formatCancelOrderReport', () => {
    test('formats report as table', () => {
      const output = formatCancelOrderReport({
        time: '2026-06-19T10:00:00.000Z'
      }, 'table');

      assert.match(output, /^time/m);
      assert.match(output, /2026-06-19T10:00:00.000Z/);
    });

    testJsonReport(formatCancelOrderReport, () => ({
      time: '2026-06-19T10:00:00.000Z'
    }));
  });
});
