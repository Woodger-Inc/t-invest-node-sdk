/**
 * Модуль CLI-команды `sandbox operation list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { OperationsRequest, OperationsResponse } from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { instrumentIdWithDeprecatedFigiOptionsSchema } from '../../args/instrument-id-options';
import { createOperationsRequest } from '../operations/request.mapper';
import { formatOperations, operationsFormats } from '../operations/reporter';

type SandboxOperationsSdk = {
  sandbox: {
    getSandboxOperations(request: OperationsRequest): Promise<OperationsResponse>;
  };
  close(): void;
};

export const sandboxOperationsCommand = sdkCommand<SandboxOperationsSdk>().define(
  {
    path: ['sandbox', 'operation', 'list'],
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
        choices: ['unspecified', 'executed', 'canceled', 'progress'],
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
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.getSandboxOperations(request);

      return formatOperations(response.operations, format);
    }
  }
);
