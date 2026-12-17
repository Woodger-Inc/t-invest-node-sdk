/**
 * Модуль CLI-команды `instrument asset list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import { InstrumentType } from '../../../generated/common';
import type { AssetsRequest, AssetsResponse } from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { assetsFormats, formatAssets } from './reporter';

type AssetsSdk = {
  instruments: {
    getAssets(request: AssetsRequest): Promise<AssetsResponse>;
  };
  close(): void;
};

type AssetInstrumentTypeName = typeof assetInstrumentTypeNames[number];

type AssetsOptions = InferOptions<typeof assetsOptionsSchema>;
type AssetsRequestOptions = CommandRequestOptions<AssetsOptions, 'instrument-type'>;

const assetInstrumentTypes = {
  unspecified: InstrumentType.INSTRUMENT_TYPE_UNSPECIFIED,
  bond: InstrumentType.INSTRUMENT_TYPE_BOND,
  share: InstrumentType.INSTRUMENT_TYPE_SHARE,
  currency: InstrumentType.INSTRUMENT_TYPE_CURRENCY,
  etf: InstrumentType.INSTRUMENT_TYPE_ETF,
  futures: InstrumentType.INSTRUMENT_TYPE_FUTURES,
  sp: InstrumentType.INSTRUMENT_TYPE_SP,
  option: InstrumentType.INSTRUMENT_TYPE_OPTION,
  'clearing-certificate': InstrumentType.INSTRUMENT_TYPE_CLEARING_CERTIFICATE
} as const;

const assetInstrumentTypeNames = Object.keys(assetInstrumentTypes) as Array<
  keyof typeof assetInstrumentTypes
>;

const assetsOptionsSchema = withSdkOptions({
  'instrument-type': {
    type: 'string',
    choices: assetInstrumentTypeNames,
    default: 'unspecified'
  },
  format: {
    type: 'string',
    choices: assetsFormats,
    default: 'table'
  }
});

export const assetsCommand = sdkCommand<AssetsSdk>().define(
  {
    path: ['instrument', 'asset', 'list'],
    options: assetsOptionsSchema,
    prepare({ options }) {
      return createAssetsRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getAssets(request);

      return formatAssets(response.assets, format);
    }
  }
);

export function createAssetsRequest(options: AssetsRequestOptions): AssetsRequest {
  return {
    instrumentType: assetInstrumentTypes[
      options['instrument-type'] as AssetInstrumentTypeName
    ]
  };
}
