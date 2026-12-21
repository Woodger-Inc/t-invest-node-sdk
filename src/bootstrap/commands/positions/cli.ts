/**
 * Модуль CLI-команды `operation positions`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PositionsRequest, PositionsResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { positionsOptionsSchema } from './options';
import { formatPositions } from './reporter';
import { createPositionsRequest } from './request.mapper';

type PositionsSdk = {
  operations: {
    getPositions(request: PositionsRequest): Promise<PositionsResponse>;
  };
};

export const positionsCommand = defineSdkCommand(
  {
    path: ['operation', 'positions'],
    options: positionsOptionsSchema,
    prepare({ options }) {
      return createPositionsRequest(options);
    }
  },
  async (sdk: PositionsSdk, request, { format }) => {
    const response = await sdk.operations.getPositions(request);

    return formatPositions(response, format);
  }
);
