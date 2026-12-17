/**
 * Модуль CLI-команды `instrument bond accrued`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import {
  GetAccruedInterestsRequest,
  type GetAccruedInterestsResponse
} from '../../../generated/instruments';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import {
  instrumentIdWithDeprecatedFigiOptionsSchema,
  resolveInstrumentIdOption
} from '../../args/instrument-id-options';
import { accruedInterestsFormats, formatAccruedInterests } from './reporter';

type AccruedInterestsSdk = {
  instruments: {
    getAccruedInterests(request: GetAccruedInterestsRequest): Promise<GetAccruedInterestsResponse>;
  };
  close(): void;
};

type AccruedInterestsOptions = InferOptions<typeof accruedInterestsOptionsSchema>;
type AccruedInterestsRequestOptions = CommandRequestOptions<
  AccruedInterestsOptions,
  'from' | 'to' | 'instrument-id' | 'figi'
>;

const accruedInterestsOptionsSchema = withSdkOptions({
  ...instrumentIdWithDeprecatedFigiOptionsSchema,
  from: {
    type: 'string',
    required: true
  },
  to: {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: accruedInterestsFormats,
    default: 'table'
  }
});

export const accruedInterestsCommand = sdkCommand<AccruedInterestsSdk>().define(
  {
    path: ['instrument', 'bond', 'accrued'],
    options: accruedInterestsOptionsSchema,
    prepare({ options }) {
      return createAccruedInterestsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getAccruedInterests(request);

      return formatAccruedInterests(response.accruedInterests, format);
    }
  }
);

export function createAccruedInterestsRequest(
  options: AccruedInterestsRequestOptions
): GetAccruedInterestsRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  const instrumentId = resolveInstrumentIdOption(options);

  return GetAccruedInterestsRequest.create({
    instrumentId,
    from,
    to
  });
}
