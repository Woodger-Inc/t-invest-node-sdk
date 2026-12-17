/**
 * Модуль CLI-команды `operation broker-report`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { BrokerReportRequest, BrokerReportResponse } from '../../../generated/operations';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import {
  parseOptionalNonNegativeInt32Option,
  parseRequiredDateTimeOption,
  requireStringOption,
  withSdkOptions
} from '../../args/command-options';
import { brokerReportFormats, formatBrokerReport } from './reporter';

type BrokerReportSdk = {
  operations: {
    getBrokerReport(request: BrokerReportRequest): Promise<BrokerReportResponse>;
  };
  close(): void;
};

type BrokerReportOptions = InferOptions<typeof brokerReportOptionsSchema>;
type BrokerReportRequestOptions = CommandRequestOptions<
  BrokerReportOptions,
  | 'task-id'
  | 'account-id'
  | 'from'
  | 'to'
  | 'page'
>;

const brokerReportOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string'
  },
  from: {
    type: 'string'
  },
  to: {
    type: 'string'
  },
  'task-id': {
    type: 'string'
  },
  page: {
    type: 'string'
  },
  format: {
    type: 'string',
    choices: brokerReportFormats,
    default: 'table'
  }
});

export function createBrokerReportRequest(
  options: BrokerReportRequestOptions
): BrokerReportRequest {
  const taskId = options['task-id'];
  const hasGenerateArgs = options['account-id'] !== undefined
    || options.from !== undefined
    || options.to !== undefined;

  if (taskId !== undefined && hasGenerateArgs) {
    throw new CliUsageError(
      "Expected either '--task-id' or '--account-id' with '--from' and '--to'"
    );
  }

  if (taskId !== undefined) {
    return {
      getBrokerReportRequest: {
        taskId,
        page: parseOptionalNonNegativeInt32Option(options.page, 'page')
      },
      generateBrokerReportRequest: undefined
    };
  }

  if (options.page !== undefined) {
    throw new CliUsageError("Expected '--page' only with '--task-id'");
  }

  const from = parseRequiredDateTimeOption(options.from, 'from');
  const to = parseRequiredDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  return {
    generateBrokerReportRequest: {
      accountId: requireStringOption(options['account-id'], 'account-id'),
      from,
      to
    },
    getBrokerReportRequest: undefined
  };
}

export const brokerReportCommand = sdkCommand<BrokerReportSdk>().define(
  {
    path: ['operation', 'broker-report'],
    options: brokerReportOptionsSchema,
    prepare({ options }) {
      return createBrokerReportRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.operations.getBrokerReport(request);

      return formatBrokerReport(response, format);
    }
  }
);
