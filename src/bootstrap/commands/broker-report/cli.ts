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
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  parseReportOptions,
  reportOptionsSchema,
  type ReportOptions
} from '../../args/report-options';
import { brokerReportFormats, formatBrokerReport } from './reporter';

type BrokerReportSdk = {
  operations: {
    getBrokerReport(request: BrokerReportRequest): Promise<BrokerReportResponse>;
  };
};

const brokerReportOptionsSchema = withSdkOptions({
  ...reportOptionsSchema,
  format: {
    type: 'string',
    choices: brokerReportFormats,
    default: 'table'
  }
});

export function createBrokerReportRequest(
  options: ReportOptions
): BrokerReportRequest {
  const request = parseReportOptions(options);

  if ('taskId' in request) {
    return {
      getBrokerReportRequest: request,
      generateBrokerReportRequest: undefined
    };
  }

  return {
    generateBrokerReportRequest: request,
    getBrokerReportRequest: undefined
  };
}

export const brokerReportCommand = defineSdkCommand(
  {
    path: ['operation', 'broker-report'],
    options: brokerReportOptionsSchema,
    prepare({ options }) {
      return createBrokerReportRequest(options);
    }
  },
  async (sdk: BrokerReportSdk, request, { format }) => {
    const response = await sdk.operations.getBrokerReport(request);

    return formatBrokerReport(response, format);
  }
);
