import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createCommandRunner } from '../command.test.runner';
import { InstrumentType, type MoneyValue } from '../../../generated/common';
import {
  OperationState,
  OperationType,
  type GetOperationsByCursorRequest,
  type GetOperationsByCursorResponse,
  type OperationItem
} from '../../../generated/operations';
import { operationsByCursorCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function operationItem(overrides: Partial<OperationItem> = {}): OperationItem {
  return {
    cursor: 'item-cursor',
    brokerAccountId: 'account-id',
    id: 'operation-id',
    parentOperationId: 'parent-operation-id',
    name: 'Buy',
    date: new Date('2026-06-19T10:00:00.000Z'),
    type: OperationType.OPERATION_TYPE_BUY,
    description: 'Buy shares',
    state: OperationState.OPERATION_STATE_EXECUTED,
    instrumentUid: 'instrument-uid',
    figi: 'BBG00QPYJ5H0',
    instrumentType: 'share',
    instrumentKind: InstrumentType.INSTRUMENT_TYPE_SHARE,
    positionUid: 'position-uid',
    payment: money(100, 0),
    price: money(10, 500000000),
    commission: money(1, 0),
    yield: undefined,
    yieldRelative: undefined,
    accruedInt: undefined,
    quantity: 10,
    quantityRest: 0,
    quantityDone: 10,
    cancelDateTime: undefined,
    cancelReason: '',
    tradesInfo: undefined,
    assetUid: 'asset-uid',
    ...overrides
  } as OperationItem;
}

function operationsByCursorResponse(
  overrides: Partial<GetOperationsByCursorResponse> = {}
): GetOperationsByCursorResponse {
  return {
    hasNext: true,
    nextCursor: 'next-cursor',
    items: [operationItem()],
    ...overrides
  } as GetOperationsByCursorResponse;
}

describe('operationsByCursorCommand', () => {
  test('calls getOperationsByCursor', async () => {
    let receivedRequest: GetOperationsByCursorRequest | undefined;
    const run = createCommandRunner(operationsByCursorCommand, () => {
      return {
        operations: {
          async getOperationsByCursor(request) {
            receivedRequest = request;

            return operationsByCursorResponse();
          }
        }
      };
    });

    const output = await run(
      [
        'operation',
        'page',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--limit=100',
        '--format=json'
      ]
    );

    assert.equal(receivedRequest?.accountId, 'account-id');
    assert.equal(receivedRequest?.limit, 100);
    assert.equal(JSON.parse(output).page.nextCursor, 'next-cursor');
  });
});
