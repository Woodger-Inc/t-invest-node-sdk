/**
 * Модуль CLI-команды `instrument currency list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type CurrenciesResponse, type InstrumentsRequest } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentsRequestFromOptions,
  instrumentStatusOptionsSchema
} from '../../args/instrument-options';
import { currenciesFormats, formatCurrencies } from './reporter';

type CurrenciesSdk = {
  instruments: {
    currencies(request: InstrumentsRequest): Promise<CurrenciesResponse>;
  };
};

export const currenciesCommand = defineSdkCommand(
  {
    path: ['instrument', 'currency', 'list'],
    options: withSdkOptions({
      ...instrumentStatusOptionsSchema,
      format: {
        type: 'string',
        choices: currenciesFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentsRequestFromOptions(options);
    }
  },
  async (sdk: CurrenciesSdk, request, { format }) => {
    const response = await sdk.instruments.currencies(request);

    return formatCurrencies(response.instruments, format);
  }
);
