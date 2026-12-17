import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { command as commandFacade } from '../../cli/contract';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import type { MoneyValue } from '../../../generated/common';
import {
  OperationState,
  OperationType,
  type Operation,
  type OperationsRequest,
  type OperationsResponse
} from '../../../generated/operations';
import { createOperationsCommand } from './cli';

function money(units: number, nano: number, currency = 'rub'): MoneyValue {
  return {
    units,
    nano,
    currency
  };
}

function operation(overrides: Partial<Operation> = {}): Operation {
  return {
    id: 'operation-id',
    parentOperationId: 'parent-operation-id',
    currency: 'rub',
    payment: money(100, 0),
    price: money(10, 500000000),
    state: OperationState.OPERATION_STATE_EXECUTED,
    quantity: 10,
    quantityRest: 0,
    figi: 'BBG00QPYJ5H0',
    instrumentType: 'share',
    date: new Date('2026-06-19T10:00:00.000Z'),
    type: 'Buy',
    operationType: OperationType.OPERATION_TYPE_BUY,
    trades: [],
    assetUid: 'asset-uid',
    positionUid: 'position-uid',
    instrumentUid: 'instrument-uid',
    ...overrides
  } as Operation;
}

function operationsResponse(overrides: Partial<OperationsResponse> = {}): OperationsResponse {
  return {
    operations: [operation()],
    ...overrides
  } as OperationsResponse;
}

describe('createOperationsCommand', () => {
  test('calls getOperations and closes sdk', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: OperationsRequest | undefined;
    let closeCalls = 0;
    const command = createOperationsCommand((options) => {
      receivedOptions = options;

      return {
        operations: {
          async getOperations(request) {
            receivedRequest = request;

            return operationsResponse();
          }
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await commandFacade.run(
      command,
      [
        'operation',
        'list',
        '--token=token',
        '--endpoint=localhost:50051',
        '--account-id=account-id',
        '--from=2026-06-01T00:00:00.000Z',
        '--to=2026-06-19T00:00:00.000Z',
        '--state=executed',
        '--format=json'
      ],
      undefined
    );

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.equal(receivedRequest?.accountId, 'account-id');
    assert.equal(
      receivedRequest?.state,
      OperationState.OPERATION_STATE_EXECUTED
    );
    assert.equal(closeCalls, 1);

    const rows: unknown = JSON.parse(output);

    assert.ok(Array.isArray(rows));

    const row: unknown = rows[0];

    assert.ok(typeof row === 'object' && row !== null && 'id' in row);
    assert.equal(row.id, 'operation-id');
  });
});
