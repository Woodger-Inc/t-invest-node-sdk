/**
 * Модуль CLI-команды `sandbox portfolio`.
 *
 * Здесь допустимы:
 * - путь команды и подключение общей схемы опций;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PortfolioRequest, PortfolioResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { portfolioOptionsSchema } from '../portfolio/options';
import { createPortfolioRequest } from '../portfolio/request.mapper';
import { formatPortfolio } from '../portfolio/reporter';

type SandboxPortfolioSdk = {
  sandbox: {
    getSandboxPortfolio(request: PortfolioRequest): Promise<PortfolioResponse>;
  };
};

export const sandboxPortfolioCommand = defineSdkCommand(
  {
    path: ['sandbox', 'portfolio'],
    options: portfolioOptionsSchema,
    prepare({ options }) {
      return createPortfolioRequest(options);
    }
  },
  async (sdk: SandboxPortfolioSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxPortfolio(request);

    return formatPortfolio(response, format);
  }
);
