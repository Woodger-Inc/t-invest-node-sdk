/**
 * Модуль CLI-команды `sandbox operation page`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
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
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createOperationsByCursorRequest } from '../operations-by-cursor/request.mapper';
import {
  formatOperationsByCursor,
  operationsByCursorFormats
} from '../operations-by-cursor/reporter';

type SandboxOperationsByCursorSdk = {
  sandbox: {
    getSandboxOperationsByCursor(
      request: GetOperationsByCursorRequest
    ): Promise<GetOperationsByCursorResponse>;
  };
  close(): void;
};

export const sandboxOperationsByCursorCommand = sdkCommand<SandboxOperationsByCursorSdk>().define(
  {
    path: ['sandbox', 'operation', 'page'],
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
        choices: ['unspecified', 'executed', 'canceled', 'progress'],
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
      const response = await sdk.sandbox.getSandboxOperationsByCursor(request);

      return formatOperationsByCursor(response, format);
    }
  }
);
