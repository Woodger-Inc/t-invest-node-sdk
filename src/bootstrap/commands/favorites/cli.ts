/**
 * Модуль CLI-команды `instrument favorite list`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type { GetFavoritesRequest, GetFavoritesResponse } from '../../../generated/instruments';
import { sdkCommand } from '../../cli/contract';
import { withSdkOptions } from '../../args/command-options';
import { favoritesFormats, formatFavorites } from './reporter';

type FavoritesSdk = {
  instruments: {
    getFavorites(request: GetFavoritesRequest): Promise<GetFavoritesResponse>;
  };
  close(): void;
};

export const favoritesCommand = sdkCommand<FavoritesSdk>().define(
  {
    path: ['instrument', 'favorite', 'list'],
    options: withSdkOptions({
      format: {
        type: 'string',
        choices: favoritesFormats,
        default: 'table'
      }
    }),
    prepare() {
      return {};
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.getFavorites(request);

      return formatFavorites(response.favoriteInstruments, format);
    }
  }
);
