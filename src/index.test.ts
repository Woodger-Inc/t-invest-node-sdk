/**
 * Модуль тестов package entrypoint проверяет публичную runtime export surface.
 *
 * Тесты смотрят на observable exports корневого модуля и не зависят от
 * внутренних bootstrap или generated implementation details.
 */

import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { BinaryReader, WireType } from '@bufbuild/protobuf/wire';
import * as packageExports from './index';
import type {
  GetTechAnalysisRequest,
  InstrumentsServiceImplementation,
  MarketDataServiceImplementation,
  MarketDataStreamServiceImplementation,
  OperationsServiceImplementation,
  OperationsStreamServiceImplementation,
  OrdersServiceImplementation,
  OrdersStreamServiceImplementation,
  PostOrderRequest,
  SandboxServiceImplementation,
  SdkError,
  SdkErrorOptions,
  SdkErrorSource,
  SignalServiceImplementation,
  StopOrdersServiceImplementation,
  TInvestInMemoryUnaryLimiterOptions,
  TInvestUnaryLimit,
  TInvestUnaryLimitContext,
  TInvestUnaryLimiter,
  TInvestUnaryLimits,
  TInvestUnaryQuota,
  UsersServiceImplementation
} from './index';

type RootServerSideImplementationContracts = [
  InstrumentsServiceImplementation,
  MarketDataServiceImplementation,
  MarketDataStreamServiceImplementation,
  OperationsServiceImplementation,
  OperationsStreamServiceImplementation,
  OrdersServiceImplementation,
  OrdersStreamServiceImplementation,
  SandboxServiceImplementation,
  SignalServiceImplementation,
  StopOrdersServiceImplementation,
  UsersServiceImplementation
];

type RootSdkErrorContracts = [
  SdkError,
  SdkErrorOptions,
  SdkErrorSource
];

type RootUnaryLimiterContracts = [
  TInvestInMemoryUnaryLimiterOptions,
  TInvestUnaryLimit,
  TInvestUnaryLimitContext,
  TInvestUnaryLimiter,
  TInvestUnaryLimits,
  TInvestUnaryQuota
];

type GeneratedServiceDefinitionRuntimeContract = {
  methods: Record<string, {
    requestType?: unknown;
    responseType?: unknown;
  }>;
};

const serverSideServiceDefinitionNames = [
  'InstrumentsServiceDefinition',
  'MarketDataServiceDefinition',
  'MarketDataStreamServiceDefinition',
  'OperationsServiceDefinition',
  'OperationsStreamServiceDefinition',
  'OrdersServiceDefinition',
  'OrdersStreamServiceDefinition',
  'SandboxServiceDefinition',
  'SignalServiceDefinition',
  'StopOrdersServiceDefinition',
  'UsersServiceDefinition'
] as const;

const signalRuntimeContractNames = [
  'StrategyType',
  'strategyTypeFromJSON',
  'strategyTypeToJSON',
  'SignalDirection',
  'signalDirectionFromJSON',
  'signalDirectionToJSON',
  'SignalState',
  'signalStateFromJSON',
  'signalStateToJSON',
  'GetStrategiesRequest',
  'GetStrategiesResponse',
  'Strategy',
  'GetSignalsRequest',
  'GetSignalsResponse',
  'Signal'
] as const;

const generatedEnumRuntimeContractNames = [
  ['ResultSubscriptionStatus', 'resultSubscriptionStatus'],
  ['Recommendation', 'recommendation'],
  ['BondType', 'bondType'],
  ['InstrumentExchangeType', 'instrumentExchangeType'],
  ['GetBondEventsRequest_EventType', 'getBondEventsRequest_EventType'],
  ['StructuredNote_LogicPortfolio', 'structuredNote_LogicPortfolio'],
  [
    'StructuredNote_ObservationPrinciple',
    'structuredNote_ObservationPrinciple'
  ],
  ['StructuredNote_YieldType', 'structuredNote_YieldType'],
  [
    'GetAssetReportsResponse_AssetReportPeriodType',
    'getAssetReportsResponse_AssetReportPeriodType'
  ],
  [
    'GetInsiderDealsResponse_TradeDirection',
    'getInsiderDealsResponse_TradeDirection'
  ],
  ['TradeSourceType', 'tradeSourceType'],
  ['CandleSource', 'candleSource'],
  ['MarketValueType', 'marketValueType'],
  ['OrderBookType', 'orderBookType'],
  ['LastPriceType', 'lastPriceType'],
  ['GetCandlesRequest_CandleSource', 'getCandlesRequest_CandleSource'],
  [
    'GetTechAnalysisRequest_IndicatorInterval',
    'getTechAnalysisRequest_IndicatorInterval'
  ],
  ['GetTechAnalysisRequest_TypeOfPrice', 'getTechAnalysisRequest_TypeOfPrice'],
  [
    'GetTechAnalysisRequest_IndicatorType',
    'getTechAnalysisRequest_IndicatorType'
  ],
  [
    'OperationsAccountSubscriptionStatus',
    'operationsAccountSubscriptionStatus'
  ],
  ['TimeInForceType', 'timeInForceType'],
  ['OrderIdType', 'orderIdType'],
  [
    'OrderStateStreamResponse_MarkerType',
    'orderStateStreamResponse_MarkerType'
  ],
  [
    'OrderStateStreamResponse_StatusCauseInfo',
    'orderStateStreamResponse_StatusCauseInfo'
  ],
  ['StopOrderStatusOption', 'stopOrderStatusOption'],
  ['ExchangeOrderType', 'exchangeOrderType'],
  ['TakeProfitType', 'takeProfitType'],
  ['TrailingValueType', 'trailingValueType'],
  ['TrailingStopStatus', 'trailingStopStatus'],
  ['AccountValue', 'accountValue']
] as const;

describe('package entrypoint', () => {
  test('exposes generated server-side service definitions', () => {
    for (const exportName of serverSideServiceDefinitionNames) {
      assert.equal(hasPackageExport(exportName), true);
    }
  });

  test(
    'exposes request and response runtime contracts used by service definitions',
    () => {
      const messages = new Set<unknown>();

      for (const exportName of serverSideServiceDefinitionNames) {
        const serviceDefinition = getPackageExport(
          exportName
        ) as GeneratedServiceDefinitionRuntimeContract;

        for (const method of Object.values(serviceDefinition.methods)) {
          messages.add(method.requestType);
          messages.add(method.responseType);
        }
      }

      for (const message of messages) {
        assertMessageRuntimeContractIsExported(message);
      }
    }
  );

  test('exposes generated server-side service implementation types', () => {
    assert.equal(
      11 satisfies RootServerSideImplementationContracts['length'],
      11
    );
  });

  test('exposes SignalService contracts', () => {
    for (const exportName of signalRuntimeContractNames) {
      assert.equal(hasPackageExport(exportName), true);
    }
  });

  for (const exportName of ['Rating', 'MarketValueStatistic'] as const) {
    test(`exposes ${exportName} message contract`, () => {
      assert.equal(hasPackageExport(exportName), true);
    });
  }

  test('preserves the public Timestamp JSON object representation', () => {
    const timestamp = { seconds: 1_700_000_000, nanos: 123_456_789 };

    assert.deepEqual(packageExports.Timestamp.toJSON(timestamp), timestamp);
    assert.deepEqual(packageExports.Timestamp.fromJSON(timestamp), timestamp);
    assert.deepEqual(
      packageExports.Timestamp.toJSON({ seconds: 0, nanos: 0 }),
      {}
    );
  });

  test('encodes dates before the Unix epoch with non-negative Timestamp nanos', () => {
    const ping = packageExports.Ping.create({ time: new Date(-1) });

    const bytes = packageExports.Ping.encode(ping).finish();

    // Преобразование обратно в Date скрыло бы отрицательное значение nanos.
    const reader = new BinaryReader(bytes);

    assert.deepEqual(reader.tag(), [1, WireType.LengthDelimited]);

    const timestamp = packageExports.Timestamp.decode(reader.bytes());

    assert.deepEqual(timestamp, { seconds: -1, nanos: 999_000_000 });
  });

  test('keeps Date fields as ISO strings in message JSON', () => {
    const orderDate = new Date('2026-10-20T08:16:50.123Z');
    const request = packageExports.GetOrderStateRequest.fromPartial({
      orderDate
    });

    assert.deepEqual(packageExports.GetOrderStateRequest.toJSON(request), {
      orderDate: orderDate.toISOString()
    });
    assert.deepEqual(
      packageExports.GetOrderStateRequest.fromJSON({
        orderDate: orderDate.toISOString()
      }).orderDate,
      orderDate
    );
  });

  test('exposes generated enum contracts used by public DTOs', () => {
    for (const [enumName, converterName] of generatedEnumRuntimeContractNames) {
      assert.equal(hasPackageExport(enumName), true);
      assert.equal(
        typeof getPackageExport(`${converterName}FromJSON`),
        'function'
      );
      assert.equal(
        typeof getPackageExport(`${converterName}ToJSON`),
        'function'
      );
    }

    const timeInForce: PostOrderRequest['timeInForce'] = packageExports
      .timeInForceTypeFromJSON('TIME_IN_FORCE_DAY');
    const indicatorType: GetTechAnalysisRequest['indicatorType'] =
      packageExports.getTechAnalysisRequest_IndicatorTypeFromJSON(
        'INDICATOR_TYPE_SMA'
      );
    const interval: GetTechAnalysisRequest['interval'] = packageExports
      .getTechAnalysisRequest_IndicatorIntervalFromJSON(
        'INDICATOR_INTERVAL_ONE_DAY'
      );
    const typeOfPrice: GetTechAnalysisRequest['typeOfPrice'] = packageExports
      .getTechAnalysisRequest_TypeOfPriceFromJSON('TYPE_OF_PRICE_CLOSE');

    assert.equal(
      packageExports.timeInForceTypeToJSON(timeInForce),
      'TIME_IN_FORCE_DAY'
    );
    assert.equal(
      packageExports.getTechAnalysisRequest_IndicatorTypeToJSON(indicatorType),
      'INDICATOR_TYPE_SMA'
    );
    assert.equal(
      packageExports.getTechAnalysisRequest_IndicatorIntervalToJSON(interval),
      'INDICATOR_INTERVAL_ONE_DAY'
    );
    assert.equal(
      packageExports.getTechAnalysisRequest_TypeOfPriceToJSON(typeOfPrice),
      'TYPE_OF_PRICE_CLOSE'
    );
  });

  test('does not expose generated client runtime contracts', () => {
    assert.equal(hasPackageExport('UsersServiceClient'), false);
  });

  test('exposes the public SDK runtime contracts', () => {
    assert.equal(typeof packageExports.TInvestNodeSDK, 'function');
    assert.equal(hasPackageExport('CandleInterval'), true);
    assert.equal(hasPackageExport('OrderType'), true);
    assert.equal(hasPackageExport('defaultConfig'), true);
    assert.equal(hasPackageExport('defineUnaryLimits'), true);
    assert.equal(hasPackageExport('createInMemoryUnaryLimiter'), true);
    assert.equal(hasPackageExport('recordStream'), true);
    assert.equal(hasPackageExport('replayStream'), true);
    assert.equal(hasPackageExport('SdkError'), true);
    assert.equal(hasPackageExport('SdkErrorCode'), true);
    assert.equal(hasPackageExport('isSdkError'), true);
    assert.equal(3 satisfies RootSdkErrorContracts['length'], 3);
    assert.equal(6 satisfies RootUnaryLimiterContracts['length'], 6);
  });
});

function hasPackageExport(name: string): boolean {
  return Object.hasOwn(packageExports, name);
}

function getPackageExport(name: string): unknown {
  return packageExports[name as keyof typeof packageExports];
}

function assertMessageRuntimeContractIsExported(message: unknown): void {
  assert.ok(message);
  assert.equal(
    (Object.values(packageExports) as readonly unknown[]).includes(message),
    true
  );
}
