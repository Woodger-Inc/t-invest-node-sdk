/**
 * Модуль CLI-команды `operation portfolio`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование request mapping в command-owned mapper;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { PortfolioRequest, PortfolioResponse } from '../../../generated/operations';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { formatPortfolio, portfolioFormats } from './reporter';
import { createPortfolioRequest } from './request.mapper';

type PortfolioSdk = {
  operations: {
    getPortfolio(request: PortfolioRequest): Promise<PortfolioResponse>;
  };
  close(): void;
};

const portfolioCurrencyNames = ['rub', 'usd', 'eur'] as const;

export const portfolioCommand = sdkCommand<PortfolioSdk>().define(
  {
    path: ['operation', 'portfolio'],
    options: withSdkOptions({
      'account-id': {
        type: 'string',
        required: true
      },
      currency: {
        type: 'string',
        choices: portfolioCurrencyNames,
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
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.operations.getPortfolio(request);

      return formatPortfolio(response, format);
    }
  }
);
