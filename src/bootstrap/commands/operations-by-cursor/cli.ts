/**
 * Модуль CLI-команды `operation page`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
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
import { defineSdkCommand } from '../../cli/contract';
import { operationsByCursorOptionsSchema } from './options';
import { formatOperationsByCursor } from './reporter';
import { createOperationsByCursorRequest } from './request.mapper';

type OperationsByCursorSdk = {
  operations: {
    getOperationsByCursor(
      request: GetOperationsByCursorRequest
    ): Promise<GetOperationsByCursorResponse>;
  };
};

export const operationsByCursorCommand = defineSdkCommand(
  {
    path: ['operation', 'page'],
    options: operationsByCursorOptionsSchema,
    prepare({ options }) {
      return createOperationsByCursorRequest(options);
    }
  },
  async (sdk: OperationsByCursorSdk, request, { format }) => {
    const response = await sdk.operations.getOperationsByCursor(request);

    return formatOperationsByCursor(response, format);
  }
);
