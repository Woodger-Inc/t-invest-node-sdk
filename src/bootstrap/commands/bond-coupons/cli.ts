/**
 * Модуль CLI-команды `instrument bond coupons`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { GetBondCouponsRequest, type GetBondCouponsResponse } from '../../../generated/instruments';
import { CliUsageError, type InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseDateTimeOption, withSdkOptions } from '../../args/command-options';
import {
  instrumentIdWithDeprecatedFigiOptionsSchema,
  resolveInstrumentIdOption
} from '../../args/instrument-id-options';
import { bondCouponsFormats, formatBondCoupons } from './reporter';

type BondCouponsSdk = {
  instruments: {
    getBondCoupons(request: GetBondCouponsRequest): Promise<GetBondCouponsResponse>;
  };
  close(): void;
};

type BondCouponsOptions = InferOptions<typeof bondCouponsOptionsSchema>;
type BondCouponsRequestOptions = CommandRequestOptions<
  BondCouponsOptions,
  'from' | 'to' | 'instrument-id' | 'figi'
>;

const bondCouponsOptionsSchema = withSdkOptions({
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
    choices: bondCouponsFormats,
    default: 'table'
  }
});

export const bondCouponsCommand = sdkCommand<BondCouponsSdk>().define(
  {
    path: ['instrument', 'bond', 'coupons'],
    options: bondCouponsOptionsSchema,
    prepare({ options }) {
      return createBondCouponsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getBondCoupons(request);

      return formatBondCoupons(response.events, format);
    }
  }
);

export function createBondCouponsRequest(
  options: BondCouponsRequestOptions
): GetBondCouponsRequest {
  const from = parseDateTimeOption(options.from, 'from');
  const to = parseDateTimeOption(options.to, 'to');

  if (from.getTime() > to.getTime()) {
    throw new CliUsageError(
      "Expected '--from' to be earlier than or equal to '--to'"
    );
  }

  const instrumentId = resolveInstrumentIdOption(options);

  return GetBondCouponsRequest.create({
    instrumentId,
    from,
    to
  });
}
