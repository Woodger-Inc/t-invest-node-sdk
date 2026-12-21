/**
 * Модуль CLI-команды `instrument option show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { InstrumentRequest, OptionResponse } from '../../../generated/instruments';
import { defineSdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentLookupRequestFromOptions,
  instrumentLookupOptionsSchema
} from '../../args/instrument-options';
import { formatOption, optionFormats } from './reporter';

type OptionSdk = {
  instruments: {
    optionBy(request: InstrumentRequest): Promise<OptionResponse>;
  };
};

export const optionCommand = defineSdkCommand(
  {
    path: ['instrument', 'option', 'show'],
    options: withSdkOptions({
      ...instrumentLookupOptionsSchema,
      format: {
        type: 'string',
        choices: optionFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentLookupRequestFromOptions(options);
    }
  },
  async (sdk: OptionSdk, request, { format }) => {
    const response = await sdk.instruments.optionBy(request);

    return formatOption(response, format);
  }
);
