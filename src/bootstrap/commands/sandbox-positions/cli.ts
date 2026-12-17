/**
 * Модуль CLI-команды `sandbox position list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PositionsRequest, PositionsResponse } from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createPositionsRequest } from '../positions/request.mapper';
import { formatPositions, positionsFormats } from '../positions/reporter';

type SandboxPositionsSdk = {
  sandbox: {
    getSandboxPositions(request: PositionsRequest): Promise<PositionsResponse>;
  };
  close(): void;
};

export const sandboxPositionsCommand = sdkCommand<SandboxPositionsSdk>().define(
  {
    path: ['sandbox', 'position', 'list'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      format: {
        type: 'string',
        choices: positionsFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createPositionsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.sandbox.getSandboxPositions(request);

      return formatPositions(response, format);
    }
  }
);
