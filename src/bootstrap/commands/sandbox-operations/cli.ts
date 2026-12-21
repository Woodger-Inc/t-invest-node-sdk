/**
 * Модуль CLI-команды `sandbox operation list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { OperationsRequest, OperationsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { operationsOptionsSchema } from '../operations/options';
import { createOperationsRequest } from '../operations/request.mapper';
import { formatOperations } from '../operations/reporter';

type SandboxOperationsSdk = {
  sandbox: {
    getSandboxOperations(request: OperationsRequest): Promise<OperationsResponse>;
  };
};

export const sandboxOperationsCommand = defineSdkCommand(
  {
    path: ['sandbox', 'operation', 'list'],
    options: operationsOptionsSchema,
    prepare({ options }) {
      return createOperationsRequest(options);
    }
  },
  async (sdk: SandboxOperationsSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxOperations(request);

    return formatOperations(response.operations, format);
  }
);
