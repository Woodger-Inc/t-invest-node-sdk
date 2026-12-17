/**
 * Модуль CLI-команды `instrument favorite edit`.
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
  EditFavoritesActionType,
  EditFavoritesRequest,
  type EditFavoritesResponse
} from '../../../generated/instruments';
import type { InferOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { parseCommaSeparatedStringListOption, withSdkOptions } from '../../args/command-options';
import {
  assertSideEffectConfirmed,
  sideEffectConfirmationOptionsSchema
} from '../../args/side-effect-args';
import {
  instrumentIdWithDeprecatedFigiOptionsSchema,
  resolveInstrumentIdOption
} from '../../args/instrument-id-options';
import { editFavoritesFormats, formatEditFavorites } from './reporter';

type EditFavoritesSdk = {
  instruments: {
    editFavorites(request: EditFavoritesRequest): Promise<EditFavoritesResponse>;
  };
  close(): void;
};

type EditFavoritesActionName = keyof typeof editFavoriteActions;

type EditFavoritesOptions = InferOptions<typeof editFavoritesOptionsSchema>;
type EditFavoritesRequestOptions = CommandRequestOptions<
  EditFavoritesOptions,
  'instrument-id' | 'figi' | 'action'
>;

const editFavoriteActions = {
  add: EditFavoritesActionType.EDIT_FAVORITES_ACTION_TYPE_ADD,
  del: EditFavoritesActionType.EDIT_FAVORITES_ACTION_TYPE_DEL
} as const;

const editFavoriteActionNames = Object.keys(
  editFavoriteActions
) as EditFavoritesActionName[];

const editFavoritesOptionsSchema = withSdkOptions({
  ...instrumentIdWithDeprecatedFigiOptionsSchema,
  action: {
    type: 'string',
    choices: editFavoriteActionNames,
    required: true
  },
  ...sideEffectConfirmationOptionsSchema,
  format: {
    type: 'string',
    choices: editFavoritesFormats,
    default: 'table'
  }
});

export const editFavoritesCommand = sdkCommand<EditFavoritesSdk>().define(
  {
    path: ['instrument', 'favorite', 'edit'],
    options: editFavoritesOptionsSchema,
    prepare({ options }) {
      assertSideEffectConfirmed(options.confirm);

      return createEditFavoritesRequest(options);
    }
  },
  {
    async handle({ context: sdk, payload: request, options: { format } }) {
      const response = await sdk.instruments.editFavorites(request);

      return formatEditFavorites(response, format);
    }
  }
);

export function createEditFavoritesRequest(
  options: EditFavoritesRequestOptions
): EditFavoritesRequest {
  return EditFavoritesRequest.create({
    instruments: parseCommaSeparatedStringListOption(
      resolveInstrumentIdOption(options),
      'instrument-id'
    ).map((instrumentId) => ({
      instrumentId
    })),
    actionType: editFavoriteActions[options.action]
  });
}
