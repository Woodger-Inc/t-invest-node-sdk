/**
 * Модуль CLI-команды `instrument option list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { FilterOptionsRequest, OptionsResponse } from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { formatOptionsBy, optionsByFormats } from './reporter';

type OptionsBySdk = {
  instruments: {
    optionsBy(request: FilterOptionsRequest): Promise<OptionsResponse>;
  };
  close(): void;
};

type OptionsByOptions = InferOptions<typeof optionsByOptionsSchema>;
type OptionsByRequestOptions = CommandRequestOptions<
  OptionsByOptions,
  'basic-asset-uid' | 'basic-asset-position-uid'
>;

const optionsByOptionsSchema = withSdkOptions({
  'basic-asset-uid': {
    type: 'string',
    required: true
  },
  'basic-asset-position-uid': {
    type: 'string'
  },
  format: {
    type: 'string',
    choices: optionsByFormats,
    default: 'table'
  }
});

export const optionsByCommand = sdkCommand<OptionsBySdk>().define(
  {
    path: ['instrument', 'option', 'list'],
    options: optionsByOptionsSchema,
    prepare({ options }) {
      return createOptionsByRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.optionsBy(request);

      return formatOptionsBy(response.instruments, format);
    }
  }
);

export function createOptionsByRequest(options: OptionsByRequestOptions): FilterOptionsRequest {
  return {
    basicAssetUid: options['basic-asset-uid'],
    basicAssetPositionUid: options['basic-asset-position-uid'] ?? ''
  };
}
