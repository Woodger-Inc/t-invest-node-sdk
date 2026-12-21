/**
 * Модуль CLI-команды `operation foreign-dividends-report`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  GetDividendsForeignIssuerRequest,
  GetDividendsForeignIssuerResponse
} from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  parseReportOptions,
  reportOptionsSchema,
  type ReportOptions
} from '../../args/report-options';
import { dividendsForeignIssuerFormats, formatDividendsForeignIssuer } from './reporter';

type DividendsForeignIssuerSdk = {
  operations: {
    getDividendsForeignIssuer(
      request: GetDividendsForeignIssuerRequest
    ): Promise<GetDividendsForeignIssuerResponse>;
  };
};

const dividendsForeignIssuerOptionsSchema = withSdkOptions({
  ...reportOptionsSchema,
  format: {
    type: 'string',
    choices: dividendsForeignIssuerFormats,
    default: 'table'
  }
});

export function createDividendsForeignIssuerRequest(
  options: ReportOptions
): GetDividendsForeignIssuerRequest {
  const request = parseReportOptions(options);

  if ('taskId' in request) {
    return {
      getDivForeignIssuerReport: request,
      generateDivForeignIssuerReport: undefined
    };
  }

  return {
    generateDivForeignIssuerReport: request,
    getDivForeignIssuerReport: undefined
  };
}

export const dividendsForeignIssuerCommand = defineSdkCommand(
  {
    path: ['operation', 'foreign-dividends-report'],
    options: dividendsForeignIssuerOptionsSchema,
    prepare({ options }) {
      return createDividendsForeignIssuerRequest(options);
    }
  },
  async (sdk: DividendsForeignIssuerSdk, request, { format }) => {
    const response = await sdk.operations.getDividendsForeignIssuer(request);

    return formatDividendsForeignIssuer(response, format);
  }
);
