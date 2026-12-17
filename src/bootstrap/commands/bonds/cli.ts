/**
 * Модуль CLI-команды `instrument bond list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { BondsResponse, InstrumentsRequest } from '../../../generated/instruments';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import {
  createInstrumentsRequestFromOptions,
  instrumentStatusOptionsSchema
} from '../../args/instruments-args';
import { bondsFormats, formatBonds } from './reporter';

type BondsSdk = {
  instruments: {
    bonds(request: InstrumentsRequest): Promise<BondsResponse>;
  };
  close(): void;
};

export const bondsCommand = sdkCommand<BondsSdk>().define(
  {
    path: ['instrument', 'bond', 'list'],
    options: withSdkOptions({
      ...instrumentStatusOptionsSchema,
      format: {
        type: 'string',
        choices: bondsFormats,
        default: 'table'
      }
    }),
    prepare({ options }) {
      return createInstrumentsRequestFromOptions(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.bonds(request);

      return formatBonds(response.instruments, format);
    }
  }
);
