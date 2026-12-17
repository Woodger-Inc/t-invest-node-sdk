/**
 * Модуль CLI-команды `stop-order list`.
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
  GetStopOrdersRequest,
  StopOrderStatusOption,
  type GetStopOrdersResponse
} from '../../../generated/stoporders';
import type { InferOptions } from 'icore';
import { defineSdkCommand } from '../../cli/contract';
import type { CommandRequestOptions } from '../../args/command-options';
import { withSdkOptions } from '../../args/command-options';
import { formatStopOrders, stopOrdersFormats } from './reporter';

type StopOrdersSdk = {
  stopOrders: {
    getStopOrders(request: GetStopOrdersRequest): Promise<GetStopOrdersResponse>;
  };
};

type StopOrdersOptions = InferOptions<typeof stopOrdersOptionsSchema>;
type StopOrdersRequestOptions = CommandRequestOptions<StopOrdersOptions, 'account-id'>;

const stopOrdersOptionsSchema = withSdkOptions({
  'account-id': {
    type: 'string',
    required: true
  },
  format: {
    type: 'string',
    choices: stopOrdersFormats,
    default: 'table'
  }
});

export const stopOrdersCommand = defineSdkCommand(
  {
    path: ['stop-order', 'list'],
    options: stopOrdersOptionsSchema,
    prepare({ options }) {
      return createStopOrdersRequest(options);
    }
  },
  async (sdk: StopOrdersSdk, request, { format }) => {
    const response = await sdk.stopOrders.getStopOrders(request);

    return formatStopOrders(response, format);
  }
);

export function createStopOrdersRequest(options: StopOrdersRequestOptions): GetStopOrdersRequest {
  return {
    accountId: options['account-id'],
    status: StopOrderStatusOption.STOP_ORDER_STATUS_UNSPECIFIED,
    from: undefined,
    to: undefined
  };
}
