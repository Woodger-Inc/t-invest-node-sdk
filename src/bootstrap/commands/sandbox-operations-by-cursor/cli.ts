/**
 * Модуль CLI-команды `sandbox operation page`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  GetOperationsByCursorRequest,
  GetOperationsByCursorResponse
} from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { operationsByCursorOptionsSchema } from '../operations-by-cursor/options';
import { createOperationsByCursorRequest } from '../operations-by-cursor/request.mapper';
import { formatOperationsByCursor } from '../operations-by-cursor/reporter';

type SandboxOperationsByCursorSdk = {
  sandbox: {
    getSandboxOperationsByCursor(
      request: GetOperationsByCursorRequest
    ): Promise<GetOperationsByCursorResponse>;
  };
};

export const sandboxOperationsByCursorCommand = defineSdkCommand(
  {
    path: ['sandbox', 'operation', 'page'],
    options: operationsByCursorOptionsSchema,
    prepare({ options }) {
      return createOperationsByCursorRequest(options);
    }
  },
  async (sdk: SandboxOperationsByCursorSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxOperationsByCursor(request);

    return formatOperationsByCursor(response, format);
  }
);
