/**
 * Модуль CLI-команды `operation positions`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PositionsRequest, PositionsResponse } from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatPositions, positionsFormats } from './reporter';
import { createPositionsRequest } from './request.mapper';

type PositionsSdk = {
  operations: {
    getPositions(request: PositionsRequest): Promise<PositionsResponse>;
  };
  close(): void;
};

export const positionsCommand = sdkCommand<PositionsSdk>().define(
  {
    path: ['operation', 'positions'],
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
      const response = await sdk.operations.getPositions(request);

      return formatPositions(response, format);
    }
  }
);
