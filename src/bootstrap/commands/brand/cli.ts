/**
 * Модуль CLI-команды `instrument brand show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { Brand, GetBrandRequest } from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { brandFormats, formatBrand } from './reporter';

type BrandSdk = {
  instruments: {
    getBrandBy(request: GetBrandRequest): Promise<Brand>;
  };
  close(): void;
};

type BrandOptions = InferOptions<typeof brandOptionsSchema>;
type BrandRequestOptions = CommandRequestOptions<BrandOptions, 'id'>;

const brandOptionsSchema = withSdkOptions({
  id: {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: brandFormats,
    default: 'table'
  }
});

export const brandCommand = sdkCommand<BrandSdk>().define(
  {
    path: ['instrument', 'brand', 'show'],
    options: brandOptionsSchema,
    prepare({ options }) {
      return createBrandRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getBrandBy(request);

      return formatBrand(response, format);
    }
  }
);

export function createBrandRequest(options: BrandRequestOptions): GetBrandRequest {
  return {
    id: options.id
  };
}
