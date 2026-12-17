/**
 * Модуль CLI-команды `instrument asset show`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { AssetRequest, AssetResponse } from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { assetFormats, formatAsset } from './reporter';

type AssetSdk = {
  instruments: {
    getAssetBy(request: AssetRequest): Promise<AssetResponse>;
  };
  close(): void;
};

type AssetOptions = InferOptions<typeof assetOptionsSchema>;
type AssetRequestOptions = CommandRequestOptions<AssetOptions, 'id'>;

const assetOptionsSchema = withSdkOptions({
  id: {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: assetFormats,
    default: 'table'
  }
});

export const assetCommand = sdkCommand<AssetSdk>().define(
  {
    path: ['instrument', 'asset', 'show'],
    options: assetOptionsSchema,
    prepare({ options }) {
      return createAssetRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getAssetBy(request);

      return formatAsset(response, format);
    }
  }
);

export function createAssetRequest(options: AssetRequestOptions): AssetRequest {
  return {
    id: options.id
  };
}
