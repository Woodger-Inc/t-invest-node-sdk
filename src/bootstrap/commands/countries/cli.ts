/**
 * Модуль CLI-команды `instrument country list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetCountriesRequest, GetCountriesResponse } from '../../../generated/instruments';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { countriesFormats, formatCountries } from './reporter';

type CountriesSdk = {
  instruments: {
    getCountries(request: GetCountriesRequest): Promise<GetCountriesResponse>;
  };
  close(): void;
};

export const countriesCommand = sdkCommand<CountriesSdk>().define(
  {
    path: ['instrument', 'country', 'list'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: countriesFormats,
        default: 'table'
      }
    }),
    prepare() {
      return {};
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getCountries(request);

      return formatCountries(response.countries, format);
    }
  }
);
