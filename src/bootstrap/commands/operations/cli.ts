/**
 * Модуль CLI-команды `operation list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type OperationsRequest, type OperationsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { instrumentIdWithDeprecatedFigiOptionsSchema } from '../../args/instrument-id-options';
import { formatOperations, operationsFormats } from './reporter';
import { createOperationsRequest } from './request.mapper';

type OperationsSdk = {
  operations: {
    getOperations(request: OperationsRequest): Promise<OperationsResponse>;
  };
};

const operationStateNames = [
  'unspecified',
  'executed',
  'canceled',
  'progress'
] as const;

export const operationsCommand = defineSdkCommand(
  {
    path: ['operation', 'list'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      from: {
        type: 'string',
        required: true
      },
      to: {
        type: 'string',
        required: true
      },
      ...instrumentIdWithDeprecatedFigiOptionsSchema,
      state: {
        type: 'string',
        choices: operationStateNames,
        default: 'unspecified'
      },
      format: {
        type: 'string',
        choices: operationsFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createOperationsRequest(options);
    }
  },
  async (sdk: OperationsSdk, request, { format }) => {
    const response = await sdk.operations.getOperations(request);

    return formatOperations(response.operations, format);
  }
);
