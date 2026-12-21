import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { parseReportOptions } from './report-options';

describe('parseReportOptions', () => {
  test('requests page zero when only the task id is given', () => {
    assert.deepEqual(parseReportOptions({ 'task-id': 'task-id' }), {
      taskId: 'task-id',
      page: 0
    });
  });

  test('rejects any generation option alongside a task id', () => {
    for (const field of ['account-id', 'from', 'to']) {
      assert.throws(
        () => parseReportOptions({ 'task-id': 'task-id', [field]: 'value' }),
        /Expected either '--task-id' or '--account-id' with '--from' and '--to'/,
        field
      );
    }
  });

  test('rejects a page without a task id', () => {
    assert.throws(
      () => parseReportOptions({ page: '1' }),
      /Expected '--page' only with '--task-id'/
    );
  });

  test('rejects a negative page', () => {
    assert.throws(
      () => parseReportOptions({ 'task-id': 'task-id', page: '-1' }),
      /Expected '--page' as integer greater than or equal to 0/
    );
  });

  test('requires both dates and the account id to generate a report', () => {
    const from = '2026-06-01T00:00:00Z';
    const to = '2026-06-19T00:00:00Z';

    assert.throws(() => parseReportOptions({ to }), /Expected required argument '--from'/);
    assert.throws(() => parseReportOptions({ from }), /Expected required argument '--to'/);
    assert.throws(() => parseReportOptions({ from, to }), /Expected required argument '--account-id'/);
  });

  test('rejects an inverted date range', () => {
    assert.throws(
      () => parseReportOptions({
        'account-id': 'account-id',
        from: '2026-06-19T00:00:00Z',
        to: '2026-06-01T00:00:00Z'
      }),
      /Expected '--from' to be earlier than or equal to '--to'/
    );
  });
});
