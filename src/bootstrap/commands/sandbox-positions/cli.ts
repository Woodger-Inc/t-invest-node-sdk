/**
 * Модуль CLI-команды `sandbox position list`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PositionsRequest, PositionsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { positionsOptionsSchema } from '../positions/options';
import { createPositionsRequest } from '../positions/request.mapper';
import { formatPositions } from '../positions/reporter';

type SandboxPositionsSdk = {
  sandbox: {
    getSandboxPositions(request: PositionsRequest): Promise<PositionsResponse>;
  };
};

export const sandboxPositionsCommand = defineSdkCommand(
  {
    path: ['sandbox', 'position', 'list'],
    options: positionsOptionsSchema,
    prepare({ options }) {
      return createPositionsRequest(options);
    }
  },
  async (sdk: SandboxPositionsSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxPositions(request);

    return formatPositions(response, format);
  }
);
