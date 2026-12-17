/**
 * Модуль CLI-команды `account margin`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - преобразование CLI options в generated request;
 * - вызов SDK из контекста команды и передача ответа в форматтер.
 *
 * Здесь не должно быть ручного table/json rendering или application report
 * contracts.
 */

import type {
  GetMarginAttributesRequest,
  GetMarginAttributesResponse
} from '../../../generated/users';
import type { InferOptions } from 'icore';
import { defineSdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { formatMarginAttributes, marginAttributesFormats } from './reporter';

type MarginAttributesSdk = {
  users: {
    getMarginAttributes(request: GetMarginAttributesRequest): Promise<GetMarginAttributesResponse>;
  };
};

type MarginAttributesOptions = InferOptions<typeof marginAttributesOptionsSchema>;
type MarginAttributesRequestOptions = CommandRequestOptions<MarginAttributesOptions, 'account-id'>;

const marginAttributesOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: marginAttributesFormats,
    default: 'table'
  }
});

export const marginAttributesCommand = defineSdkCommand(
  {
    path: ['account', 'margin'],
    options: marginAttributesOptionsSchema,
    prepare({ options }) {
      return createMarginAttributesRequest(options);
    }
  },
  async (sdk: MarginAttributesSdk, request, { format }) => {
    const response = await sdk.users.getMarginAttributes(request);

    return formatMarginAttributes(response, format);
  }
);

export function createMarginAttributesRequest(
  options: MarginAttributesRequestOptions
): GetMarginAttributesRequest {
  return {
    accountId: options['account-id']
  };
}
