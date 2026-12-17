/**
 * Модуль CLI-команды `sandbox portfolio`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - переиспользование общего production/Sandbox request mapper-а;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PortfolioRequest, PortfolioResponse } from '../../../generated/operations';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { createPortfolioRequest } from '../portfolio/request.mapper';
import { formatPortfolio, portfolioFormats } from '../portfolio/reporter';

type SandboxPortfolioSdk = {
  sandbox: {
    getSandboxPortfolio(request: PortfolioRequest): Promise<PortfolioResponse>;
  };
};

export const sandboxPortfolioCommand = defineSdkCommand(
  {
    path: ['sandbox', 'portfolio'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      currency: {
        type: 'string',
        choices: ['rub', 'usd', 'eur'],
        default: 'rub'
      },
      format: {
        type: 'string',
        choices: portfolioFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createPortfolioRequest(options);
    }
  },
  async (sdk: SandboxPortfolioSdk, request, { format }) => {
    const response = await sdk.sandbox.getSandboxPortfolio(request);

    return formatPortfolio(response, format);
  }
);
