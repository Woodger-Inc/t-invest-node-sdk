/** Общие параметры генерации отчёта и получения страницы по идентификатору задачи. */
import { CliUsageError, type InferOptions } from 'icore';
import {
  type CommandRequestOptions,
  parseDateRange,
  parseOptionalNonNegativeInt32Option,
  requireStringOption
} from './command-options';

export const reportOptionsSchema = {
  'account-id': { type: 'string' },
  from: { type: 'string' },
  to: { type: 'string' },
  'task-id': { type: 'string' },
  page: { type: 'string' }
} as const;

export type ReportOptions = CommandRequestOptions<
  InferOptions<typeof reportOptionsSchema>,
  keyof typeof reportOptionsSchema
>;

type ReportRequest =
  | { taskId: string; page: number }
  | { accountId: string; from: Date; to: Date };

export function parseReportOptions(options: ReportOptions): ReportRequest {
  const taskId = options['task-id'];
  const hasGenerationOptions = options['account-id'] !== undefined
    || options.from !== undefined
    || options.to !== undefined;

  if (taskId !== undefined && hasGenerationOptions) {
    throw new CliUsageError(
      "Expected either '--task-id' or '--account-id' with '--from' and '--to'"
    );
  }

  if (taskId !== undefined) {
    return {
      taskId,
      page: parseOptionalNonNegativeInt32Option(options.page, 'page')
    };
  }

  if (options.page !== undefined) {
    throw new CliUsageError("Expected '--page' only with '--task-id'");
  }

  const { from, to } = parseDateRange(options.from, options.to);

  return {
    accountId: requireStringOption(options['account-id'], 'account-id'),
    from,
    to
  };
}
