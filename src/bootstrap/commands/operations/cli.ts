/**
 * Модуль CLI-команды `operation list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type OperationsRequest, type OperationsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { operationsOptionsSchema } from './options';
import { formatOperations } from './reporter';
import { createOperationsRequest } from './request.mapper';

type OperationsSdk = {
  operations: {
    getOperations(request: OperationsRequest): Promise<OperationsResponse>;
  };
};

export const operationsCommand = defineSdkCommand(
  {
    path: ['operation', 'list'],
    options: operationsOptionsSchema,
    prepare({ options }) {
      return createOperationsRequest(options);
    }
  },
  async (sdk: OperationsSdk, request, { format }) => {
    const response = await sdk.operations.getOperations(request);

    return formatOperations(response.operations, format);
  }
);
