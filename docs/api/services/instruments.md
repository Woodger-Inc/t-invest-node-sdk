# `sdk.instruments` · `InstrumentsService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Справочные данные об инструментах и активах, события эмитентов и избранное. Для методов с `InstrumentRequest` нужны `id` и `idType`. При поиске по тикеру укажите также `classCode`. Списки с `InstrumentsRequest` можно фильтровать по `instrumentStatus` и `instrumentExchange`.

**Поиск и расписание** · [`findInstrument`](#findinstrument) · [`getInstrumentBy`](#getinstrumentby) · [`tradingSchedules`](#tradingschedules) · [`indicatives`](#indicatives)

**Акции и фонды** · [`shareBy`](#shareby) · [`shares`](#shares) · [`getDividends`](#getdividends) · [`etfBy`](#etfby) · [`etfs`](#etfs)

**Облигации** · [`bondBy`](#bondby) · [`bonds`](#bonds) · [`getBondCoupons`](#getbondcoupons) · [`getBondEvents`](#getbondevents) · [`getAccruedInterests`](#getaccruedinterests)

**Валюты** · [`currencyBy`](#currencyby) · [`currencies`](#currencies)

**Фьючерсы и опционы** · [`futureBy`](#futureby) · [`futures`](#futures) · [`getFuturesMargin`](#getfuturesmargin) · [`optionBy`](#optionby) · [`optionsBy`](#optionsby) · [`options`](#options)

**Цифровые активы и структурные ноты** · [`dfaBy`](#dfaby) · [`dfas`](#dfas) · [`structuredNoteBy`](#structurednoteby) · [`structuredNotes`](#structurednotes)

**Активы и эмитенты** · [`getAssetBy`](#getassetby) · [`getAssets`](#getassets) · [`getAssetFundamentals`](#getassetfundamentals) · [`getAssetReports`](#getassetreports) · [`getCountries`](#getcountries) · [`getBrands`](#getbrands) · [`getBrandBy`](#getbrandby)

**Аналитика и новости** · [`getConsensusForecasts`](#getconsensusforecasts) · [`getForecastBy`](#getforecastby) · [`getRiskRates`](#getriskrates) · [`getInsiderDeals`](#getinsiderdeals) · [`news`](#news)

**Избранное** · [`getFavorites`](#getfavorites) · [`editFavorites`](#editfavorites) · [`getFavoriteGroups`](#getfavoritegroups) · [`createFavoriteGroup`](#createfavoritegroup) · [`deleteFavoriteGroup`](#deletefavoritegroup)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Подставляйте UID инструмента нужного вида в `instrumentId`. Идентификаторы актива, бренда и группы избранного указываются отдельно.

```ts
import {
  EditFavoritesActionType, InstrumentIdType, InstrumentStatus
} from '@woodger/t-invest-node-sdk';

const instrumentId = 'INSTRUMENT_UID';
const assetUid = 'ASSET_UID';
const groupId = 'GROUP_ID';
const idType = InstrumentIdType.INSTRUMENT_ID_TYPE_UID;
const instrumentStatus = InstrumentStatus.INSTRUMENT_STATUS_BASE;
const from = new Date('2026-01-01T00:00:00Z');
const to = new Date('2026-02-01T00:00:00Z');
```

## `findInstrument`

```ts
findInstrument(
  request: DeepPartial<FindInstrumentRequest>,
  options?: TInvestCallOptions
): Promise<FindInstrumentResponse>;
```

Ищет инструменты по строке `query`. Результат `instruments` содержит краткие описания с UID, тикером и классом. Можно сузить поиск по `instrumentKind` и доступности торгов через API.

```ts
const { instruments } = await sdk.instruments.findInstrument({
  query: 'SBER', apiTradeAvailableFlag: true
});
```

Одинаковый тикер встречается в разных классах. При известном классе используйте [`getInstrumentBy`](#getinstrumentby).

## `getInstrumentBy`

```ts
getInstrumentBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<InstrumentResponse>;
```

Возвращает общие сведения об инструменте. При наличии `instrument` в нём доступны `uid`, размер лота `lot` и шаг цены `minPriceIncrement`.

```ts
const { instrument } = await sdk.instruments.getInstrumentBy({
  idType: InstrumentIdType.INSTRUMENT_ID_TYPE_TICKER,
  id: 'SBER',
  classCode: 'TQBR'
});
```

[Поиск по тикеру и получение UID](https://woodger.org/ru/t-invest-node-sdk/examples/instrument-lookup).

## `tradingSchedules`

```ts
tradingSchedules(
  request: DeepPartial<TradingSchedulesRequest>,
  options?: TInvestCallOptions
): Promise<TradingSchedulesResponse>;
```

Возвращает расписания в массиве `exchanges` за период `from`–`to`. Чтобы выбрать конкретную площадку или расчётный календарь, передайте `exchange`.

```ts
const { exchanges } = await sdk.instruments.tradingSchedules({ from, to });
```

## `indicatives`

```ts
indicatives(
  request: DeepPartial<IndicativesRequest>,
  options?: TInvestCallOptions
): Promise<IndicativesResponse>;
```

Возвращает индикативные инструменты, включая индексы и товары. Запрос не содержит фильтров.

```ts
const { instruments } = await sdk.instruments.indicatives({});
```

## `shareBy`

```ts
shareBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<ShareResponse>;
```

Возвращает сведения об акции в `instrument`. Поля `shareType` и `ipoDate` описывают тип акции и дату первичного размещения.

```ts
const { instrument } = await sdk.instruments.shareBy({ idType, id: instrumentId });
```

## `shares`

```ts
shares(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<SharesResponse>;
```

Возвращает список акций. В массиве `instruments` у каждой акции есть `uid`, `ticker` и `classCode`.

```ts
const { instruments } = await sdk.instruments.shares({ instrumentStatus });
```

## `getDividends`

```ts
getDividends(
  request: DeepPartial<GetDividendsRequest>,
  options?: TInvestCallOptions
): Promise<GetDividendsResponse>;
```

Возвращает дивиденды для `instrumentId`. Даты `from` и `to` фильтруют записи по дате фиксации реестра `recordDate`.

```ts
const { dividends } = await sdk.instruments.getDividends({ instrumentId, from, to });
```

## `etfBy`

```ts
etfBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<EtfResponse>;
```

Возвращает сведения о фонде в `instrument`, включая направление инвестирования `focusType` и периодичность ребалансировки `rebalancingFreq`.

```ts
const { instrument } = await sdk.instruments.etfBy({ idType, id: instrumentId });
```

## `etfs`

```ts
etfs(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<EtfsResponse>;
```

Возвращает массив фондов `instruments`. Фонд из списка можно запросить отдельно через [`etfBy`](#etfby).

```ts
const { instruments } = await sdk.instruments.etfs({ instrumentStatus });
```

## `bondBy`

```ts
bondBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<BondResponse>;
```

Возвращает облигацию в поле `instrument`. Номинал указан в `nominal`, дата погашения — в `maturityDate`, число купонов в год — в `couponQuantityPerYear`.

```ts
const { instrument } = await sdk.instruments.bondBy({ idType, id: instrumentId });
```

## `bonds`

```ts
bonds(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<BondsResponse>;
```

Возвращает список облигаций в `instruments`. Для запроса купонов передайте `uid` выбранной облигации как `instrumentId`.

```ts
const { instruments } = await sdk.instruments.bonds({ instrumentStatus });
```

## `getBondCoupons`

```ts
getBondCoupons(
  request: DeepPartial<GetBondCouponsRequest>,
  options?: TInvestCallOptions
): Promise<GetBondCouponsResponse>;
```

Возвращает купонные выплаты для `instrumentId` в `events`. Даты `from` и `to` ограничивают период по дате выплаты купона.

```ts
const { events } = await sdk.instruments.getBondCoupons({ instrumentId, from, to });
```

## `getBondEvents`

```ts
getBondEvents(
  request: DeepPartial<GetBondEventsRequest>,
  options?: TInvestCallOptions
): Promise<GetBondEventsResponse>;
```

Возвращает события по облигации, включая купоны, оферты и погашение. Укажите `instrumentId` и при необходимости даты или тип события `type`.

```ts
const { events } = await sdk.instruments.getBondEvents({ instrumentId, from, to });
```

## `getAccruedInterests`

```ts
getAccruedInterests(
  request: DeepPartial<GetAccruedInterestsRequest>,
  options?: TInvestCallOptions
): Promise<GetAccruedInterestsResponse>;
```

Возвращает историю накопленного купонного дохода в `accruedInterests`. Для запроса нужны идентификатор облигации и обе даты периода.

```ts
const { accruedInterests } = await sdk.instruments.getAccruedInterests({ instrumentId, from, to });
```

## `currencyBy`

```ts
currencyBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<CurrencyResponse>;
```

Возвращает сведения о валютном инструменте. Его код валюты доступен в `instrument.isoCurrencyName`.

```ts
const { instrument } = await sdk.instruments.currencyBy({ idType, id: instrumentId });
```

## `currencies`

```ts
currencies(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<CurrenciesResponse>;
```

Возвращает валютные инструменты в массиве `instruments`. Для каждой записи доступны в том числе номинал и размер лота.

```ts
const { instruments } = await sdk.instruments.currencies({ instrumentStatus });
```

## `futureBy`

```ts
futureBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<FutureResponse>;
```

Возвращает фьючерс в `instrument`. Поля `basicAsset` и `expirationDate` описывают базовый актив и дату экспирации.

```ts
const { instrument } = await sdk.instruments.futureBy({ idType, id: instrumentId });
```

## `futures`

```ts
futures(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<FuturesResponse>;
```

Возвращает фьючерсы в массиве `instruments`. Для отдельного контракта можно получить [размер гарантийного обеспечения](#getfuturesmargin).

```ts
const { instruments } = await sdk.instruments.futures({ instrumentStatus });
```

## `getFuturesMargin`

```ts
getFuturesMargin(
  request: DeepPartial<GetFuturesMarginRequest>,
  options?: TInvestCallOptions
): Promise<GetFuturesMarginResponse>;
```

Возвращает значения гарантийного обеспечения для покупки и продажи фьючерса, а также шаг цены `minPriceIncrement` и его стоимость `minPriceIncrementAmount`.

```ts
const { initialMarginOnBuy, initialMarginOnSell } = await sdk.instruments.getFuturesMargin({ instrumentId });
```

## `optionBy`

```ts
optionBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<OptionResponse>;
```

Возвращает опцион в `instrument`. В `strikePrice` содержится цена исполнения, в `expirationDate` — дата экспирации.

```ts
const { instrument } = await sdk.instruments.optionBy({ idType, id: instrumentId });
```

## `optionsBy`

```ts
optionsBy(
  request: DeepPartial<FilterOptionsRequest>,
  options?: TInvestCallOptions
): Promise<OptionsResponse>;
```

Возвращает опционы на выбранный базовый актив. В `basicAssetUid` передайте UID этого актива. Для уточнения фильтра предусмотрены `basicAssetPositionUid` и `basicInstrumentId`.

```ts
const { instruments } = await sdk.instruments.optionsBy({ basicAssetUid: assetUid });
```

## `options`

```ts
options(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<OptionsResponse>;
```

Устаревший RPC. Возвращает список опционов по общим фильтрам `InstrumentsRequest`. Для новых запросов используйте [`optionsBy`](#optionsby) с `FilterOptionsRequest`.

```ts
const { instruments } = await sdk.instruments.options({ instrumentStatus });
```

## `dfaBy`

```ts
dfaBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<DfaResponse>;
```

Возвращает цифровой финансовый актив. Поля `uid`, `nominal` и `maturityDate` находятся непосредственно в ответе `DfaResponse`.

```ts
const { uid, nominal } = await sdk.instruments.dfaBy({ idType, id: instrumentId });
```

## `dfas`

```ts
dfas(
  request: DeepPartial<DfasRequest>,
  options?: TInvestCallOptions
): Promise<DfasResponse>;
```

Возвращает массив цифровых финансовых активов `instruments`. У запроса нет полей.

```ts
const { instruments } = await sdk.instruments.dfas({});
```

## `structuredNoteBy`

```ts
structuredNoteBy(
  request: DeepPartial<InstrumentRequest>,
  options?: TInvestCallOptions
): Promise<StructuredNoteResponse>;
```

Возвращает структурную ноту в `instrument`. В `basicAssets` перечислены базовые активы, в `maturityDate` указана дата погашения.

```ts
const { instrument } = await sdk.instruments.structuredNoteBy({ idType, id: instrumentId });
```

## `structuredNotes`

```ts
structuredNotes(
  request: DeepPartial<InstrumentsRequest>,
  options?: TInvestCallOptions
): Promise<StructuredNotesResponse>;
```

Возвращает массив структурных нот `instruments` с идентификаторами и параметрами выпуска.

```ts
const { instruments } = await sdk.instruments.structuredNotes({ instrumentStatus });
```

## `getAssetBy`

```ts
getAssetBy(
  request: DeepPartial<AssetRequest>,
  options?: TInvestCallOptions
): Promise<AssetResponse>;
```

Возвращает сведения об активе в `asset`. В поле `id` укажите UID актива, например `assetUid` из [`getInstrumentBy`](#getinstrumentby).

```ts
const { asset } = await sdk.instruments.getAssetBy({ id: assetUid });
```

## `getAssets`

```ts
getAssets(
  request: DeepPartial<AssetsRequest>,
  options?: TInvestCallOptions
): Promise<AssetsResponse>;
```

Возвращает активы и связанные с ними инструменты в `assets`. Фильтры запроса — `instrumentType` и `instrumentStatus`. Для фьючерсов и опционов предусмотрены отдельные методы.

```ts
const { assets } = await sdk.instruments.getAssets({ instrumentStatus });
```

## `getAssetFundamentals`

```ts
getAssetFundamentals(
  request: DeepPartial<GetAssetFundamentalsRequest>,
  options?: TInvestCallOptions
): Promise<GetAssetFundamentalsResponse>;
```

Возвращает фундаментальные показатели в `fundamentals`. Поле `assets` принимает до 100 идентификаторов активов за один вызов.

```ts
const { fundamentals } = await sdk.instruments.getAssetFundamentals({ assets: [assetUid] });
```

## `getAssetReports`

```ts
getAssetReports(
  request: DeepPartial<GetAssetReportsRequest>,
  options?: TInvestCallOptions
): Promise<GetAssetReportsResponse>;
```

Возвращает календарь выхода отчётности эмитента в `events`. Здесь нужен идентификатор инструмента `instrumentId`. Период задают необязательные даты `from` и `to`.

```ts
const { events } = await sdk.instruments.getAssetReports({ instrumentId, from, to });
```

## `getCountries`

```ts
getCountries(
  request: DeepPartial<GetCountriesRequest>,
  options?: TInvestCallOptions
): Promise<GetCountriesResponse>;
```

Возвращает справочник стран в массиве `countries`. У запроса нет параметров.

```ts
const { countries } = await sdk.instruments.getCountries({});
```

## `getBrands`

```ts
getBrands(
  request: DeepPartial<GetBrandsRequest>,
  options?: TInvestCallOptions
): Promise<GetBrandsResponse>;
```

Возвращает страницу брендов `brands` и сведения о странице `paging`. Укажите номер страницы и число записей.

```ts
const { brands, paging } = await sdk.instruments.getBrands({
  paging: { pageNumber: 0, limit: 20 }
});
```

## `getBrandBy`

```ts
getBrandBy(
  request: DeepPartial<GetBrandRequest>,
  options?: TInvestCallOptions
): Promise<Brand>;
```

Принимает UID бренда в поле `id`. Название, описание и сведения о компании доступны в самом объекте `Brand`.

```ts
const brand = await sdk.instruments.getBrandBy({ id: 'BRAND_UID' });
```

## `getConsensusForecasts`

```ts
getConsensusForecasts(
  request: DeepPartial<GetConsensusForecastsRequest>,
  options?: TInvestCallOptions
): Promise<GetConsensusForecastsResponse>;
```

Возвращает страницу консенсус-прогнозов. Для запроса используется поле `paging`, а в ответе массив `items` сопровождается полем `page`.

```ts
const { items, page } = await sdk.instruments.getConsensusForecasts({
  paging: { pageNumber: 0, limit: 20 }
});
```

## `getForecastBy`

```ts
getForecastBy(
  request: DeepPartial<GetForecastRequest>,
  options?: TInvestCallOptions
): Promise<GetForecastResponse>;
```

Возвращает прогнозы инвестдомов по `instrumentId`. В `targets` находятся отдельные прогнозы, в `consensus` — сводная оценка.

```ts
const { targets, consensus } = await sdk.instruments.getForecastBy({ instrumentId });
```

## `getRiskRates`

```ts
getRiskRates(
  request: DeepPartial<RiskRatesRequest>,
  options?: TInvestCallOptions
): Promise<RiskRatesResponse>;
```

Запрашивает ставки риска для списка инструментов. Передайте массив строк в `instrumentId`. Ответ содержит массив `instrumentRiskRates`.

```ts
const { instrumentRiskRates } = await sdk.instruments.getRiskRates({ instrumentId: [instrumentId] });
```

[Переход с устаревших полей риска](https://woodger.org/ru/t-invest-node-sdk/examples/deprecated-fields#перенести-изменение-в-модель-приложения).

## `getInsiderDeals`

```ts
getInsiderDeals(
  request: DeepPartial<GetInsiderDealsRequest>,
  options?: TInvestCallOptions
): Promise<GetInsiderDealsResponse>;
```

Возвращает сделки инсайдеров для `instrumentId`. В `limit` можно задать до 100 записей. Для продолжения передайте полученный `nextCursor` в одноимённом поле запроса.

```ts
const { insiderDeals, nextCursor } = await sdk.instruments.getInsiderDeals({ instrumentId, limit: 20 });
```

## `news`

```ts
news(
  request: DeepPartial<NewsRequest>,
  options?: TInvestCallOptions
): Promise<NewsResponse>;
```

Возвращает страницу новостей в `items`. Если `hasNext` равен `true`, используйте числовой `nextCursor` как `cursor` следующего запроса.

```ts
const { items, hasNext, nextCursor } = await sdk.instruments.news({ limit: 20 });
```

## `getFavorites`

```ts
getFavorites(
  request: DeepPartial<GetFavoritesRequest>,
  options?: TInvestCallOptions
): Promise<GetFavoritesResponse>;
```

Возвращает избранные инструменты в `favoriteInstruments`. Для выборки по группе передайте её `groupId`.

```ts
const { favoriteInstruments } = await sdk.instruments.getFavorites({ groupId });
```

## `editFavorites`

```ts
editFavorites(
  request: DeepPartial<EditFavoritesRequest>,
  options?: TInvestCallOptions
): Promise<EditFavoritesResponse>;
```

Изменяет избранное. В `instruments` укажите объекты с `instrumentId`, в `actionType` — добавление или удаление. Возвращает обновлённый массив `favoriteInstruments`.

```ts
const { favoriteInstruments } = await sdk.instruments.editFavorites({
  groupId, instruments: [{ instrumentId }],
  actionType: EditFavoritesActionType.EDIT_FAVORITES_ACTION_TYPE_ADD
});
```

## `getFavoriteGroups`

```ts
getFavoriteGroups(
  request: DeepPartial<GetFavoriteGroupsRequest>,
  options?: TInvestCallOptions
): Promise<GetFavoriteGroupsResponse>;
```

Возвращает группы избранного в `groups`. Фильтры `instrumentId` и `excludedGroupId` принимают массивы идентификаторов.

```ts
const { groups } = await sdk.instruments.getFavoriteGroups({ instrumentId: [instrumentId] });
```

## `createFavoriteGroup`

```ts
createFavoriteGroup(
  request: DeepPartial<CreateFavoriteGroupRequest>,
  options?: TInvestCallOptions
): Promise<CreateFavoriteGroupResponse>;
```

Создаёт группу избранного и возвращает `groupId` и `groupName`. Передайте имя длиной до 255 символов и шестизначный код цвета без `#`. Описание `note` необязательно.

```ts
const group = await sdk.instruments.createFavoriteGroup({ groupName: 'Облигации', groupColor: '3596AA' });
```

## `deleteFavoriteGroup`

```ts
deleteFavoriteGroup(
  request: DeepPartial<DeleteFavoriteGroupRequest>,
  options?: TInvestCallOptions
): Promise<DeleteFavoriteGroupResponse>;
```

Удаляет группу избранного по её `groupId`. В сообщении ответа нет полей.

```ts
await sdk.instruments.deleteFavoriteGroup({ groupId });
```
