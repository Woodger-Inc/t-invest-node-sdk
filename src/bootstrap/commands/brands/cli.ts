/**
 * Модуль CLI-команды `instrument brand list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetBrandsRequest, GetBrandsResponse } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { brandsFormats, formatBrands } from './reporter';

type BrandsSdk = {
  instruments: {
    getBrands(request: GetBrandsRequest): Promise<GetBrandsResponse>;
  };
};

export const brandsCommand = defineSdkCommand(
  {
    path: ['instrument', 'brand', 'list'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: brandsFormats,
        default: 'table'
      }
    }),
    prepare() {
      return { paging: undefined };
    }
  },
  async (sdk: BrandsSdk, request, { format }) => {
    const response = await sdk.instruments.getBrands(request);

    return formatBrands(response.brands, format);
  }
);
