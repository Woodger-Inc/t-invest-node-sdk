/**
 * Модуль CLI-команды `instrument currency show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { type CurrencyResponse, type InstrumentRequest } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentLookupRequestFromOptions,
  instrumentLookupOptionsSchema
} from '../../args/instrument-options';
import { currencyFormats, formatCurrency } from './reporter';

type CurrencySdk = {
  instruments: {
    currencyBy(request: InstrumentRequest): Promise<CurrencyResponse>;
  };
};

export const currencyCommand = defineSdkCommand(
  {
    path: ['instrument', 'currency', 'show'],
    options: withSdkOptions({
      ...instrumentLookupOptionsSchema,
      format: {
        type: 'string',
        choices: currencyFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentLookupRequestFromOptions(options);
    }
  },
  async (sdk: CurrencySdk, request, { format }) => {
    const response = await sdk.instruments.currencyBy(request);

    return formatCurrency(response, format);
  }
);
