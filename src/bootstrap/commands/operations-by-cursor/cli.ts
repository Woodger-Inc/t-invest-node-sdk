/**
 * Модуль CLI-команды `operation page`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import {
  type GetOperationsByCursorRequest,
  type GetOperationsByCursorResponse
} from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatOperationsByCursor, operationsByCursorFormats } from './reporter';
import { createOperationsByCursorRequest } from './request.mapper';

type OperationsByCursorSdk = {
  operations: {
    getOperationsByCursor(
      request: GetOperationsByCursorRequest
    ): Promise<GetOperationsByCursorResponse>;
  };
  close(): void;
};

const operationStateNames = [
  'unspecified',
  'executed',
  'canceled',
  'progress'
] as const;

export const operationsByCursorCommand = sdkCommand<OperationsByCursorSdk>().define(
  {
    path: ['operation', 'page'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      'instrument-id': {
        type: 'string'
      },
      from: {
        type: 'string'
      },
      to: {
        type: 'string'
      },
      cursor: {
        type: 'string'
      },
      limit: {
        type: 'string'
      },
      'operation-type': {
        type: 'string'
      },
      state: {
        type: 'string',
        choices: operationStateNames,
        default: 'unspecified'
      },
      'without-commissions': {
        type: 'boolean',
        default: false
      },
      'without-trades': {
        type: 'boolean',
        default: false
      },
      'without-overnights': {
        type: 'boolean',
        default: false
      },
      format: {
        type: 'string',
        choices: operationsByCursorFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createOperationsByCursorRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.operations.getOperationsByCursor(request);

      return formatOperationsByCursor(response, format);
    }
  }
);
