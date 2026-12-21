/**
 * Модуль CLI-команды `operation portfolio`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PortfolioRequest, PortfolioResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { portfolioOptionsSchema } from './options';
import { formatPortfolio } from './reporter';
import { createPortfolioRequest } from './request.mapper';

type PortfolioSdk = {
  operations: {
    getPortfolio(request: PortfolioRequest): Promise<PortfolioResponse>;
  };
};

export const portfolioCommand = defineSdkCommand(
  {
    path: ['operation', 'portfolio'],
    options: portfolioOptionsSchema,
    prepare({ options }) {
      return createPortfolioRequest(options);
    }
  },
  async (sdk: PortfolioSdk, request, { format }) => {
    const response = await sdk.operations.getPortfolio(request);

    return formatPortfolio(response, format);
  }
);
