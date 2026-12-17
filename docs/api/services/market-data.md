# `sdk.marketData` · `MarketDataService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Котировки, свечи, сделки и торговые статусы на момент запроса. Для подписок используйте [`sdk.marketdataStream`](./market-data-stream.md).

**Рыночные данные** · [`getCandles`](#getcandles) · [`getLastPrices`](#getlastprices) · [`getClosePrices`](#getcloseprices) · [`getOrderBook`](#getorderbook) · [`getLastTrades`](#getlasttrades)

**Торговля** · [`getTradingStatus`](#gettradingstatus) · [`getTradingStatuses`](#gettradingstatuses)

**Расчёты** · [`getTechAnalysis`](#gettechanalysis) · [`getMarketValues`](#getmarketvalues)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Замените `instrumentId` на [UID инструмента](https://woodger.org/ru/t-invest-node-sdk/examples/instrument-lookup). Время начала и конца периода передавайте как `Date`.

```ts
import {
  CandleInterval,
  GetTechAnalysisRequest_IndicatorInterval as IndicatorInterval,
  GetTechAnalysisRequest_IndicatorType as IndicatorType,
  GetTechAnalysisRequest_TypeOfPrice as TypeOfPrice,
  MarketValueType
} from '@woodger/t-invest-node-sdk';

const instrumentId = 'INSTRUMENT_UID';
const to = new Date();
const from = new Date(to.getTime() - 60 * 60 * 1000);
```

## `getCandles`

```ts
getCandles(
  request: DeepPartial<GetCandlesRequest>,
  options?: TInvestCallOptions
): Promise<GetCandlesResponse>;
```

Возвращает свечи инструмента за период `from`–`to`. Задайте размер свечи через `interval`. В каждой свече `isComplete` показывает, завершился ли интервал.

```ts
const { candles } = await sdk.marketData.getCandles({
  instrumentId, from, to,
  interval: CandleInterval.CANDLE_INTERVAL_1_MIN
});
```

[Минутные свечи](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls#получить-минутные-свечи) · [Догрузка истории за большой период](https://woodger.org/ru/t-invest-node-sdk/examples/market-data-recovery#догрузить-историю).

## `getLastPrices`

```ts
getLastPrices(
  request: DeepPartial<GetLastPricesRequest>,
  options?: TInvestCallOptions
): Promise<GetLastPricesResponse>;
```

Возвращает последние цены инструментов в `lastPrices`. Здесь `instrumentId` — массив строк, даже для одного инструмента. Для выбора источника цены есть `lastPriceType`.

```ts
const { lastPrices } = await sdk.marketData.getLastPrices({ instrumentId: [instrumentId] });
```

## `getClosePrices`

```ts
getClosePrices(
  request: DeepPartial<GetClosePricesRequest>,
  options?: TInvestCallOptions
): Promise<GetClosePricesResponse>;
```

Возвращает цены закрытия в `closePrices`. Каждый элемент `instruments` — объект с полем `instrumentId`.

```ts
const { closePrices } = await sdk.marketData.getClosePrices({
  instruments: [{ instrumentId }]
});
```

## `getOrderBook`

```ts
getOrderBook(
  request: DeepPartial<GetOrderBookRequest>,
  options?: TInvestCallOptions
): Promise<GetOrderBookResponse>;
```

Возвращает снимок стакана. В `depth` укажите глубину. Заявки на покупку находятся в `bids`, на продажу — в `asks`.

```ts
const { bids, asks } = await sdk.marketData.getOrderBook({ instrumentId, depth: 10 });
```

## `getLastTrades`

```ts
getLastTrades(
  request: DeepPartial<GetLastTradesRequest>,
  options?: TInvestCallOptions
): Promise<GetLastTradesResponse>;
```

Возвращает обезличенные сделки по инструменту за период `from`–`to`. Для фильтра по источнику используйте `tradeSource`. В ответе также доступна валюта цены `priceCurrency`.

```ts
const { trades } = await sdk.marketData.getLastTrades({ instrumentId, from, to });
```

Для сделок по собственным заявкам есть [`sdk.ordersStream.tradesStream`](./orders-stream.md#tradesstream).

## `getTradingStatus`

```ts
getTradingStatus(
  request: DeepPartial<GetTradingStatusRequest>,
  options?: TInvestCallOptions
): Promise<GetTradingStatusResponse>;
```

Возвращает текущий торговый статус одного инструмента и признаки доступности разных типов заявок, включая `limitOrderAvailableFlag` и `marketOrderAvailableFlag`.

```ts
const { tradingStatus, apiTradeAvailableFlag } = await sdk.marketData.getTradingStatus({ instrumentId });
```

## `getTradingStatuses`

```ts
getTradingStatuses(
  request: DeepPartial<GetTradingStatusesRequest>,
  options?: TInvestCallOptions
): Promise<GetTradingStatusesResponse>;
```

Принимает массив идентификаторов в `instrumentId`. Возвращает поэлементные статусы и признаки доступности торгов в `tradingStatuses`.

```ts
const { tradingStatuses } = await sdk.marketData.getTradingStatuses({ instrumentId: [instrumentId] });
```

## `getTechAnalysis`

```ts
getTechAnalysis(
  request: DeepPartial<GetTechAnalysisRequest>,
  options?: TInvestCallOptions
): Promise<GetTechAnalysisResponse>;
```

Запрашивает расчёт технического индикатора за период. Выберите индикатор, цену и интервал. В примере `length` задаёт число интервалов для простой скользящей средней.

```ts
const { technicalIndicators } = await sdk.marketData.getTechAnalysis({
  instrumentId, from, to,
  indicatorType: IndicatorType.INDICATOR_TYPE_SMA,
  interval: IndicatorInterval.INDICATOR_INTERVAL_ONE_MINUTE,
  typeOfPrice: TypeOfPrice.TYPE_OF_PRICE_CLOSE,
  length: 10
});
```

Дополнительные параметры отдельных индикаторов передаются в `deviation` и `smoothing`.

## `getMarketValues`

```ts
getMarketValues(
  request: DeepPartial<GetMarketValuesRequest>,
  options?: TInvestCallOptions
): Promise<GetMarketValuesResponse>;
```

Возвращает выбранные рыночные показатели по инструментам. Поля `instrumentId` и `values` принимают массивы. Показатели каждого инструмента находятся в его поле `values`.

```ts
const { instruments } = await sdk.marketData.getMarketValues({
  instrumentId: [instrumentId],
  values: [MarketValueType.INSTRUMENT_VALUE_LAST_PRICE]
});
```
