import { strict as assert } from 'node:assert';
import { test } from 'node:test';

export function testJsonReport<Report>(
  formatReport: (report: Report, format: 'json') => string,
  createReport: () => Report
): void {
  test('prints the complete report as indented JSON with a trailing newline', () => {
    const report = createReport();
    const expected = `${JSON.stringify(report, null, 2)}\n`;

    assert.equal(formatReport(report, 'json'), expected);
  });
}
