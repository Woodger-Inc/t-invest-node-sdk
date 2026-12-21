import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { testJsonReport } from '../reporter.test.contract';
import { createCancelStopOrderReport, formatCancelStopOrderReport } from './reporter';

describe('cancel-stop-order/reporter', () => {
  describe('createCancelStopOrderReport', () => {
    test(
      'maps generated cancel stop order response to stable report values',
      () => {
        assert.deepEqual(
          createCancelStopOrderReport({
            time: new Date('2026-06-19T10:00:00.000Z')
          }),
          {
            time: '2026-06-19T10:00:00.000Z'
          }
        );
      }
    );
  });

  describe('formatCancelStopOrderReport', () => {
    testJsonReport(formatCancelStopOrderReport, () => ({
      time: '2026-06-19T10:00:00.000Z'
    }));
  });
});
