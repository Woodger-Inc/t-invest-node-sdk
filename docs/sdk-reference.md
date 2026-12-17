# Публичный контракт SDK

> Type: Reference. [Публичные экспорты](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/index.ts) и [сигнатуры методов](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/application/dto/t-invest-services.ts) пакета `@woodger/t-invest-node-sdk`.

Т-Банк описывает сервисы, RPC и поля сообщений в proto-файлах. В [`contracts/upstream.json`](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/contracts/upstream.json) указан коммит, из которого взяты контракты для сборки SDK.

В приложении на JavaScript или TypeScript RPC `UsersService/GetAccounts` вызывается как `sdk.users.getAccounts({})`. SDK задаёт имена свойств и методов, управляет подключением, передаёт метаданные и сообщает об ошибках. Ниже `sdk` обозначает экземпляр `TInvestNodeSDK`.

- [Подключение](#подключение) · [Вызов метода](#вызов-метода) · [Метаданные и отмена](#метаданные-и-отмена) · [Закрытие SDK](#закрытие-sdk)
- [Сообщения и типы](#сообщения-и-типы) · [Квоты](#квоты) · [Ошибки](#ошибки) · [Описания сервисов для тестов](#описания-сервисов-для-тестов)
- [Сервисы и методы](#сервисы-и-методы) · [Примеры на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples)

## Подключение

Импортируйте значения и типы из `@woodger/t-invest-node-sdk`. Это единственная точка входа пакета для приложений. Для работы нужен Node.js 20.19.0 или новее.

`new TInvestNodeSDK(options: TInvestOptions)` создаёт один gRPC-канал. SDK создаёт клиент каждого сервиса при первом обращении к свойству. Повторные обращения возвращают тот же клиент.

| Поле `TInvestOptions` | Тип | Назначение |
| --- | --- | --- |
| `token` | `string` | Обязательный токен из печатных символов ASCII. Передайте его без префикса `Bearer`. SDK добавит префикс в заголовке `authorization`. |
| `endpoint` | `string` | Обязательный адрес сервера в виде `host:port`. |
| `appName?` | `string` | Имя приложения из печатных символов ASCII для `x-app-name`. При пустой строке SDK пропускает заголовок. |
| `useSsl?` | `boolean` | По умолчанию `true`. При `false` канал передаёт данные без шифрования. |
| `tls?` | `TInvestTlsOptions` | При включённом TLS поле `rootCertificates?: Buffer` с сертификатами в формате PEM полностью заменяет встроенный набор доверенных сертификатов. См. [настройки TLS](./tls-policy.md). |
| `unaryLimiter?` | `TInvestUnaryLimiter` | Ограничитель для одиночных запросов. По умолчанию SDK отправляет их без ожидания локальной квоты. |
| `unaryLimits?` | `TInvestUnaryLimits` | Переопределения [квот](#квоты) для этого экземпляра. |

Если `token` или `endpoint` пусты либо содержат одни пробелы, конструктор синхронно выбрасывает `SdkError` с кодом `SdkErrorCode.InvalidArgument`. Таким же образом он отклоняет устаревшую опцию `trackLimits`. Для ограничения частоты запросов передайте `unaryLimiter`.

Максимальный размер одного входящего сообщения — 4 194 304 байта.

## Вызов метода

Все методы принимают два аргумента. Первый — запрос или поток запросов. Второй — необязательные [параметры вызова](#метаданные-и-отмена) `options?: TInvestCallOptions`. В [таблицах методов](#сервисы-и-методы) указаны типы отдельных сообщений `Request` и `Response`.

| Вид RPC | Первый аргумент | Результат |
| --- | --- | --- |
| Одиночный запрос (100 методов) | `DeepPartial<Request>` | `Promise<Response>` |
| Поток ответов (6 методов) | `DeepPartial<Request>` | `AsyncIterable<Response>` |
| Двунаправленный поток (1 метод) | `AsyncIterable<DeepPartial<Request>>` | `AsyncIterable<Response>` |

Например, `sdk.users.getAccounts` принимает `DeepPartial<GetAccountsRequest>` и возвращает `Promise<GetAccountsResponse>`. Чтобы получить список счетов без фильтра по статусу, передайте `{}`.

```ts
import type { GetAccountsResponse, TInvestNodeSDK } from '@woodger/t-invest-node-sdk';

export function loadAccounts(sdk: TInvestNodeSDK, signal: AbortSignal): Promise<GetAccountsResponse> {
  return sdk.users.getAccounts({}, { signal });
}
```

Потоки читайте через `for await...of`. Оберните в `try...catch` весь цикл, поскольку ошибка может возникнуть при чтении очередного сообщения. В двунаправленный `sdk.marketdataStream.marketDataStream` можно передавать новые запросы на подписку и отписку по мере работы. См. [потоки и отмену](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation).

`DeepPartial<T>` делает поля запроса необязательными в TypeScript, включая поля вложенных объектов. T-Invest API по-прежнему определяет, какие поля нужны для конкретной операции, как их можно сочетать и какие права доступа требуются.

## Метаданные и отмена

Все поля `TInvestCallOptions` необязательны и действуют в пределах одного вызова.

| Поле | Тип | Действие |
| --- | --- | --- |
| `signal` | `AbortSignal` | Отменяет ожидание локальной квоты или уже отправленный вызов. Для ограничения времени можно передать `AbortSignal.timeout(5000)`. |
| `metadata` | `TInvestMetadata` | SDK копирует метаданные вызова. При совпадении ключей приоритет у заголовков, которые задал экземпляр SDK. |
| `onHeader` | `(header: TInvestMetadata) => void` | Получает начальные метаданные ответа. |
| `onTrailer` | `(trailer: TInvestMetadata) => void` | Получает завершающие метаданные ответа. |

Синхронное исключение из `onHeader` или `onTrailer` прерывает вызов. Приложение получает исходное исключение при ожидании ответа или чтении потока. SDK не ждёт завершения асинхронных обработчиков.

`TInvestMetadata` — интерфейс. Ему соответствует, например, `new Metadata()` из `nice-grpc`. Тип `TInvestMetadataValue<Key>` для ключа с окончанием `-bin` без учёта регистра равен `Uint8Array`, для других строковых литералов — `string`. Для ключа общего типа `string` возможны оба варианта.

- `set(key, value)` заменяет значения одним значением или массивом, `append(key, value)` добавляет одно. Оба метода возвращают объект метаданных.
- `get(key)` возвращает значение или `undefined`, `getAll(key)` — массив значений, `has(key)` — `boolean`.
- `delete(key)` удаляет ключ и возвращает `void`. При обходе через `for...of` каждая пара содержит ключ и массив значений.

## Закрытие SDK

`sdk.close(): void` закрывает общий канал. Его можно вызывать повторно. После закрытия обращение к свойству сервиса и новый вызов через ранее сохранённый клиент приводят к `SdkErrorCode.SdkClosed`.

При закрытии SDK отменяет ожидание локальной квоты. Для вызовов, которые уже ушли на сервер, используйте их собственный `AbortSignal`. Дождитесь завершения запросов и чтения потоков, затем вызовите `close()` в `finally`. Отмена RPC не отзывает принятую брокером заявку.

## Сообщения и типы

Имена запросов и ответов в таблицах можно импортировать прямо из пакета. Например, `GetAccountsRequest` — одновременно тип TypeScript и объект с функциями работы с сообщением. При вызове метода SDK сам кодирует запрос и декодирует ответ.

| Функции `MessageFns<T>` | Результат |
| --- | --- |
| `create(base?)` и `fromPartial(object)` | Сообщение `T` из `DeepPartial<T>` со значениями по умолчанию для пропущенных полей. |
| `encode(message).finish()` и `decode(bytes)` | Байты protobuf в виде `Uint8Array` и обратное преобразование в `T`. |
| `toJSON(message)` и `fromJSON(object)` | Представление сообщения в виде значения JavaScript для JSON и обратное преобразование в `T`. Для получения строки вызовите `JSON.stringify`. |

- Имена полей записаны в `camelCase`. Например, `subscribe_candles_request` в proto соответствует `subscribeCandlesRequest` в `MarketDataRequest`.
- Варианты `oneof` представлены отдельными необязательными полями. В каждой группе `oneof` заполняйте только одно поле. Например, запрос подписки на свечи и `ping` отправляйте в разных сообщениях `MarketDataRequest`.
- Временные метки в сообщениях T-Invest имеют тип `Date` и преобразуются в строки ISO 8601 при вызове `toJSON`. У отдельно экспортируемого `Timestamp` есть поля `seconds` и `nanos`.
- У `Quotation` есть целая часть `units` и миллиардные доли `nano`. У `MoneyValue` к ним добавляется код валюты `currency`.
- Поля `int64` представлены как `number`. Если целое при декодировании protobuf выходит за диапазон от `Number.MIN_SAFE_INTEGER` до `Number.MAX_SAFE_INTEGER`, декодирование завершается ошибкой.
- Для перечислений доступны числовые значения и функции преобразования. Например, `AccountType`, `accountTypeFromJSON` и `accountTypeToJSON`.

Чтобы проверить поля сообщения в установленной версии, перейдите к определению типа в редакторе или откройте декларации пакета через `dist/index.d.ts`. В репозитории есть [полный список экспортов из proto](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/bootstrap/generated-exports.ts).

## Квоты

SDK проверяет локальную квоту перед отправкой одиночного запроса, только если задан `unaryLimiter`. Передача одной таблицы `unaryLimits` не включает ожидание. На потоковые методы эти настройки не действуют.

### Выбор правила

В `defaultConfig: TInvestNodeSDKConfig` доступны два поля.

- `unaryLimits` содержит правила по умолчанию. При создании экземпляра SDK копирует их и применяет поверх них `options.unaryLimits`. Последующие изменения таблицы действуют только на новые экземпляры.
- `requireSideEffectConfirmation` по умолчанию равно `true` и относится к [CLI](./cli-reference.md). Приложение вызывает методы SDK без запроса подтверждения.

`UnaryLimits` — другое имя для `TInvestUnaryLimits`, таблицы `Record<string, TInvestUnaryLimit>`. У каждого правила есть два положительных конечных числа — `maxRequests` задаёт число запросов, `windowMs` задаёт длительность окна в миллисекундах.

Правило метода имеет приоритет над общим правилом сервиса. Для `sdk.users.getAccounts` SDK проверяет два ключа по порядку.

1. Полный путь метода `/tinkoff.public.invest.api.contract.v1.UsersService/GetAccounts`.
2. Короткое имя сервиса `UsersService`, если нет правила метода.

`defineUnaryLimits(definition: UnaryLimitsDefinition): UnaryLimits` строит такую таблицу из вложенного объекта. Укажите общее правило в `UsersService.default` или правило метода в `UsersService.methods.GetAccounts`. Имя RPC пишите как в proto, с заглавной буквы. Функция возвращает только переданные правила. При создании SDK неизвестный ключ или недопустимое значение квоты приводит к `SdkErrorCode.InvalidArgument`.

### Ожидание разрешения

`createInMemoryUnaryLimiter(options?: TInvestInMemoryUnaryLimiterOptions)` возвращает `TInvestUnaryLimiter`. Ограничитель выдаёт разрешения через равные интервалы в порядке поступления запросов для каждой квоты. Доля `quotaShare` по умолчанию равна `1`. Допустимы конечные числа от `0.2` до `1` включительно, при других значениях функция выбрасывает `RangeError`.

Чтобы несколько экземпляров SDK делили квоту в одном процессе, передайте им один объект ограничителя. SDK не закрывает его при вызове `close()`.

Собственный ограничитель реализует `acquire(context: TInvestUnaryLimitContext): Promise<void>`. SDK отправляет запрос на сервер, когда `acquire` успешно завершится. При ошибке запрос на сервер не уйдёт.

| Поле контекста | Что получает ограничитель |
| --- | --- |
| `path: string` | Полный путь вызванного RPC. |
| `quota: TInvestUnaryQuota` | Поля `TInvestUnaryLimit` и строка `bucket`. Одинаковые `bucket` означают общую квоту. Сравнивайте их целиком, формат строки может меняться. |
| `signal: AbortSignal` | Сигнал отмены вызова или закрытия SDK. При его срабатывании прекратите ожидание. |

Если изменить квоту одного метода так, что она будет отличаться от остальных в группе, SDK выделит ему отдельную квоту. Одинаковые переопределения для всех методов группы сохраняют общий `bucket`. Встроенный ограничитель отклоняет запросы с разными параметрами одной и той же квоты.

Локальные правила не обновляются автоматически при смене тарифа. На сайте есть [значения лимитов T-Invest](https://woodger.org/ru/t-invest-node-sdk/reference/limits) и [пример настройки ограничителя](https://woodger.org/ru/t-invest-node-sdk/examples/unary-limits).

## Ошибки

Проверяйте `isSdkError(error)` перед обращением к полям ошибки. Вариант `isSdkError(error, SdkErrorCode.Cancelled)` сразу проверяет код и сужает тип в TypeScript до `SdkError<SdkErrorCode.Cancelled>`. Обе формы и `error instanceof SdkError` распознают ошибки из разных копий пакета. Обработчики метаданных и собственный ограничитель могут выбросить обычное исключение.

`SdkError` наследует `Error`. Конструктор `new SdkError(code, message, options)` принимает `SdkErrorCode`, строку сообщения и `SdkErrorOptions`. В параметрах обязателен `source: SdkErrorSource`. Дополнительно можно передать `path?: string` с полным путём RPC, `details?: string` с подробностями и `cause?: unknown` с исходной причиной. Эти поля доступны у ошибки вместе с `name`, `message` и `code`.

Для обработки ошибки проверяйте `code` и `source` вместе. Например, `ResourceExhausted` с источником `sdk` может означать, что входящее сообщение превысило допустимый размер. Тот же код с источником `grpc` может вернуть брокер при исчерпании квоты.

| `source` | Когда возникает | Значения `SdkErrorCode` |
| --- | --- | --- |
| `grpc` | Сервер или транспорт сообщил об ошибке gRPC. | Код статуса gRPC из таблицы ниже. |
| `tls` | SDK распознал ошибку проверки сертификата или имени сервера. | `Unavailable` |
| `abort` | Приложение отменило вызов через `signal`. | `Cancelled` |
| `lifecycle` | Экземпляр закрыт до начала вызова или во время ожидания квоты. | `SdkClosed` (`SDK_CLOSED`) |
| `sdk` | Неверные настройки, отсутствие правила для ограничителя, ошибка преобразования сообщения или слишком большой ответ. | `InvalidArgument`, `UnknownUnaryLimit` (`UNKNOWN_UNARY_LIMIT`), `Internal`, `ResourceExhausted` |

### Коды статусов gRPC

| Член `SdkErrorCode` | Значение `error.code` | Член `SdkErrorCode` | Значение `error.code` |
| --- | --- | --- | --- |
| `Cancelled` | `CANCELLED` | `FailedPrecondition` | `FAILED_PRECONDITION` |
| `Unknown` | `UNKNOWN` | `Aborted` | `ABORTED` |
| `InvalidArgument` | `INVALID_ARGUMENT` | `OutOfRange` | `OUT_OF_RANGE` |
| `DeadlineExceeded` | `DEADLINE_EXCEEDED` | `Unimplemented` | `UNIMPLEMENTED` |
| `NotFound` | `NOT_FOUND` | `Internal` | `INTERNAL` |
| `AlreadyExists` | `ALREADY_EXISTS` | `Unavailable` | `UNAVAILABLE` |
| `PermissionDenied` | `PERMISSION_DENIED` | `DataLoss` | `DATA_LOSS` |
| `ResourceExhausted` | `RESOURCE_EXHAUSTED` | `Unauthenticated` | `UNAUTHENTICATED` |

Решение о повторе запроса и восстановлении подписок принимает приложение. См. [обработку ошибок и закрытие SDK](https://woodger.org/ru/t-invest-node-sdk/examples/errors-and-lifecycle).

## Описания сервисов для тестов

Для каждого интерфейса из таблицы сервисов пакет экспортирует объект `*ServiceDefinition` и тип `*ServiceImplementation`. Например, `UsersServiceDefinition` описывает RPC, а `UsersServiceImplementation` задаёт сигнатуры обработчиков для сервера `nice-grpc`. Сгенерированные клиенты `*ServiceClient` в публичные экспорты не входят.

У `UsersServiceDefinition` поле `fullName` содержит полное имя сервиса. В `methods.getAccounts` доступны имя RPC `name`, типы сообщений `requestType` и `responseType`, признаки потока `requestStream` и `responseStream`. Для определения пути RPC используйте `fullName` и `name`. Экспорт `protobufPackage` относится к `google.protobuf`.

[Тестовый gRPC-сервер](https://woodger.org/ru/t-invest-node-sdk/examples/testing-with-service-definitions) показывает, как проверить приложение с этими экспортами без подключения к брокеру.

## Сервисы и методы

SDK предоставляет 107 методов через 11 свойств `TInvestNodeSDK`. Чтобы получить имя метода, замените первую букву имени RPC на строчную. Например, `OrdersService/PostOrderAsync` соответствует `sdk.orders.postOrderAsync`. По [правилам вызова](#вызов-метода) это одиночный запрос с результатом `Promise<PostOrderAsyncResponse>`.

Обратите внимание на регистр в `sdk.marketData` и `sdk.marketdataStream`. Старые имена `sdk.marketdata` и `sdk.stoporders` при обращении из JavaScript приводят к `SdkErrorCode.InvalidArgument`. Используйте `sdk.marketData` и `sdk.stopOrders`.

| Задача | Свойство | Интерфейс | Методов |
| --- | --- | --- | ---: |
| [Счета и профиль](#счета-и-профиль) | `sdk.users` | `UsersService` | 8 |
| [Инструменты](#инструменты) | `sdk.instruments` | `InstrumentsService` | 43 |
| [Рыночные данные](#рыночные-данные) | `sdk.marketData` | `MarketDataService` | 9 |
| [Портфель и операции](#портфель-и-операции) | `sdk.operations` | `OperationsService` | 7 |
| [Заявки](#заявки) | `sdk.orders` | `OrdersService` | 8 |
| [Стоп-заявки](#стоп-заявки) | `sdk.stopOrders` | `StopOrdersService` | 3 |
| [Песочница](#песочница) | `sdk.sandbox` | `SandboxService` | 20 |
| [Стратегии и сигналы](#стратегии-и-сигналы) | `sdk.signals` | `SignalService` | 2 |
| [Потоки рыночных данных](#потоки-рыночных-данных) | `sdk.marketdataStream` | `MarketDataStreamService` | 2 |
| [Потоки портфеля и операций](#потоки-портфеля-и-операций) | `sdk.operationsStream` | `OperationsStreamService` | 3 |
| [Потоки заявок и сделок](#потоки-заявок-и-сделок) | `sdk.ordersStream` | `OrdersStreamService` | 2 |

### Счета и профиль

| Метод `sdk.users` | Запрос | Ответ |
| --- | --- | --- |
| `getAccounts` | `GetAccountsRequest` | `GetAccountsResponse` |
| `getMarginAttributes` | `GetMarginAttributesRequest` | `GetMarginAttributesResponse` |
| `getUserTariff` | `GetUserTariffRequest` | `GetUserTariffResponse` |
| `getInfo` | `GetInfoRequest` | `GetInfoResponse` |
| `getBankAccounts` | `GetBankAccountsRequest` | `GetBankAccountsResponse` |
| `currencyTransfer` | `CurrencyTransferRequest` | `CurrencyTransferResponse` |
| `payIn` | `PayInRequest` | `PayInResponse` |
| `getAccountValues` | `GetAccountValuesRequest` | `GetAccountValuesResponse` |

### Инструменты

Метод `options` помечен в proto как устаревший. Для новых вызовов используйте `optionsBy` с типом `FilterOptionsRequest`.

| Метод `sdk.instruments` | Запрос | Ответ |
| --- | --- | --- |
| `tradingSchedules` | `TradingSchedulesRequest` | `TradingSchedulesResponse` |
| `bondBy` | `InstrumentRequest` | `BondResponse` |
| `bonds` | `InstrumentsRequest` | `BondsResponse` |
| `getBondCoupons` | `GetBondCouponsRequest` | `GetBondCouponsResponse` |
| `getBondEvents` | `GetBondEventsRequest` | `GetBondEventsResponse` |
| `currencyBy` | `InstrumentRequest` | `CurrencyResponse` |
| `currencies` | `InstrumentsRequest` | `CurrenciesResponse` |
| `etfBy` | `InstrumentRequest` | `EtfResponse` |
| `etfs` | `InstrumentsRequest` | `EtfsResponse` |
| `futureBy` | `InstrumentRequest` | `FutureResponse` |
| `futures` | `InstrumentsRequest` | `FuturesResponse` |
| `optionBy` | `InstrumentRequest` | `OptionResponse` |
| `options` | `InstrumentsRequest` | `OptionsResponse` |
| `optionsBy` | `FilterOptionsRequest` | `OptionsResponse` |
| `shareBy` | `InstrumentRequest` | `ShareResponse` |
| `shares` | `InstrumentsRequest` | `SharesResponse` |
| `dfaBy` | `InstrumentRequest` | `DfaResponse` |
| `dfas` | `DfasRequest` | `DfasResponse` |
| `indicatives` | `IndicativesRequest` | `IndicativesResponse` |
| `getAccruedInterests` | `GetAccruedInterestsRequest` | `GetAccruedInterestsResponse` |
| `getFuturesMargin` | `GetFuturesMarginRequest` | `GetFuturesMarginResponse` |
| `getInstrumentBy` | `InstrumentRequest` | `InstrumentResponse` |
| `getDividends` | `GetDividendsRequest` | `GetDividendsResponse` |
| `getAssetBy` | `AssetRequest` | `AssetResponse` |
| `getAssets` | `AssetsRequest` | `AssetsResponse` |
| `getFavorites` | `GetFavoritesRequest` | `GetFavoritesResponse` |
| `editFavorites` | `EditFavoritesRequest` | `EditFavoritesResponse` |
| `createFavoriteGroup` | `CreateFavoriteGroupRequest` | `CreateFavoriteGroupResponse` |
| `deleteFavoriteGroup` | `DeleteFavoriteGroupRequest` | `DeleteFavoriteGroupResponse` |
| `getFavoriteGroups` | `GetFavoriteGroupsRequest` | `GetFavoriteGroupsResponse` |
| `getCountries` | `GetCountriesRequest` | `GetCountriesResponse` |
| `findInstrument` | `FindInstrumentRequest` | `FindInstrumentResponse` |
| `getBrands` | `GetBrandsRequest` | `GetBrandsResponse` |
| `getBrandBy` | `GetBrandRequest` | `Brand` |
| `getAssetFundamentals` | `GetAssetFundamentalsRequest` | `GetAssetFundamentalsResponse` |
| `getAssetReports` | `GetAssetReportsRequest` | `GetAssetReportsResponse` |
| `getConsensusForecasts` | `GetConsensusForecastsRequest` | `GetConsensusForecastsResponse` |
| `getForecastBy` | `GetForecastRequest` | `GetForecastResponse` |
| `getRiskRates` | `RiskRatesRequest` | `RiskRatesResponse` |
| `getInsiderDeals` | `GetInsiderDealsRequest` | `GetInsiderDealsResponse` |
| `structuredNoteBy` | `InstrumentRequest` | `StructuredNoteResponse` |
| `structuredNotes` | `InstrumentsRequest` | `StructuredNotesResponse` |
| `news` | `NewsRequest` | `NewsResponse` |

### Рыночные данные

| Метод `sdk.marketData` | Запрос | Ответ |
| --- | --- | --- |
| `getCandles` | `GetCandlesRequest` | `GetCandlesResponse` |
| `getLastPrices` | `GetLastPricesRequest` | `GetLastPricesResponse` |
| `getOrderBook` | `GetOrderBookRequest` | `GetOrderBookResponse` |
| `getTradingStatus` | `GetTradingStatusRequest` | `GetTradingStatusResponse` |
| `getTradingStatuses` | `GetTradingStatusesRequest` | `GetTradingStatusesResponse` |
| `getLastTrades` | `GetLastTradesRequest` | `GetLastTradesResponse` |
| `getClosePrices` | `GetClosePricesRequest` | `GetClosePricesResponse` |
| `getTechAnalysis` | `GetTechAnalysisRequest` | `GetTechAnalysisResponse` |
| `getMarketValues` | `GetMarketValuesRequest` | `GetMarketValuesResponse` |

### Портфель и операции

| Метод `sdk.operations` | Запрос | Ответ |
| --- | --- | --- |
| `getOperations` | `OperationsRequest` | `OperationsResponse` |
| `getPortfolio` | `PortfolioRequest` | `PortfolioResponse` |
| `getPositions` | `PositionsRequest` | `PositionsResponse` |
| `getWithdrawLimits` | `WithdrawLimitsRequest` | `WithdrawLimitsResponse` |
| `getBrokerReport` | `BrokerReportRequest` | `BrokerReportResponse` |
| `getDividendsForeignIssuer` | `GetDividendsForeignIssuerRequest` | `GetDividendsForeignIssuerResponse` |
| `getOperationsByCursor` | `GetOperationsByCursorRequest` | `GetOperationsByCursorResponse` |

### Заявки

| Метод `sdk.orders` | Запрос | Ответ |
| --- | --- | --- |
| `postOrder` | `PostOrderRequest` | `PostOrderResponse` |
| `postOrderAsync` | `PostOrderAsyncRequest` | `PostOrderAsyncResponse` |
| `cancelOrder` | `CancelOrderRequest` | `CancelOrderResponse` |
| `getOrderState` | `GetOrderStateRequest` | `OrderState` |
| `getOrders` | `GetOrdersRequest` | `GetOrdersResponse` |
| `replaceOrder` | `ReplaceOrderRequest` | `PostOrderResponse` |
| `getMaxLots` | `GetMaxLotsRequest` | `GetMaxLotsResponse` |
| `getOrderPrice` | `GetOrderPriceRequest` | `GetOrderPriceResponse` |

### Стоп-заявки

| Метод `sdk.stopOrders` | Запрос | Ответ |
| --- | --- | --- |
| `postStopOrder` | `PostStopOrderRequest` | `PostStopOrderResponse` |
| `getStopOrders` | `GetStopOrdersRequest` | `GetStopOrdersResponse` |
| `cancelStopOrder` | `CancelStopOrderRequest` | `CancelStopOrderResponse` |

### Песочница

Часть методов песочницы использует те же типы сообщений, что и основной контур. Например, `postSandboxOrder` принимает `PostOrderRequest`.

| Метод `sdk.sandbox` | Запрос | Ответ |
| --- | --- | --- |
| `openSandboxAccount` | `OpenSandboxAccountRequest` | `OpenSandboxAccountResponse` |
| `getSandboxAccounts` | `GetAccountsRequest` | `GetAccountsResponse` |
| `closeSandboxAccount` | `CloseSandboxAccountRequest` | `CloseSandboxAccountResponse` |
| `postSandboxOrder` | `PostOrderRequest` | `PostOrderResponse` |
| `postSandboxOrderAsync` | `PostOrderAsyncRequest` | `PostOrderAsyncResponse` |
| `replaceSandboxOrder` | `ReplaceOrderRequest` | `PostOrderResponse` |
| `getSandboxOrders` | `GetOrdersRequest` | `GetOrdersResponse` |
| `cancelSandboxOrder` | `CancelOrderRequest` | `CancelOrderResponse` |
| `getSandboxOrderState` | `GetOrderStateRequest` | `OrderState` |
| `getSandboxOrderPrice` | `GetOrderPriceRequest` | `GetOrderPriceResponse` |
| `getSandboxPositions` | `PositionsRequest` | `PositionsResponse` |
| `getSandboxOperations` | `OperationsRequest` | `OperationsResponse` |
| `getSandboxOperationsByCursor` | `GetOperationsByCursorRequest` | `GetOperationsByCursorResponse` |
| `getSandboxPortfolio` | `PortfolioRequest` | `PortfolioResponse` |
| `sandboxPayIn` | `SandboxPayInRequest` | `SandboxPayInResponse` |
| `getSandboxWithdrawLimits` | `WithdrawLimitsRequest` | `WithdrawLimitsResponse` |
| `getSandboxMaxLots` | `GetMaxLotsRequest` | `GetMaxLotsResponse` |
| `postSandboxStopOrder` | `PostStopOrderRequest` | `PostStopOrderResponse` |
| `getSandboxStopOrders` | `GetStopOrdersRequest` | `GetStopOrdersResponse` |
| `cancelSandboxStopOrder` | `CancelStopOrderRequest` | `CancelStopOrderResponse` |

### Стратегии и сигналы

| Метод `sdk.signals` | Запрос | Ответ |
| --- | --- | --- |
| `getStrategies` | `GetStrategiesRequest` | `GetStrategiesResponse` |
| `getSignals` | `GetSignalsRequest` | `GetSignalsResponse` |

### Потоки рыночных данных

В `marketDataStream` передавайте последовательность запросов. Для `marketDataServerSideStream` достаточно одного запроса с подписками.

| Метод `sdk.marketdataStream` | Запрос | Элемент ответа |
| --- | --- | --- |
| `marketDataStream` | `MarketDataRequest` | `MarketDataResponse` |
| `marketDataServerSideStream` | `MarketDataServerSideStreamRequest` | `MarketDataResponse` |

### Потоки портфеля и операций

| Метод `sdk.operationsStream` | Запрос | Элемент ответа |
| --- | --- | --- |
| `portfolioStream` | `PortfolioStreamRequest` | `PortfolioStreamResponse` |
| `positionsStream` | `PositionsStreamRequest` | `PositionsStreamResponse` |
| `operationsStream` | `OperationsStreamRequest` | `OperationsStreamResponse` |

### Потоки заявок и сделок

| Метод `sdk.ordersStream` | Запрос | Элемент ответа |
| --- | --- | --- |
| `tradesStream` | `TradesStreamRequest` | `TradesStreamResponse` |
| `orderStateStream` | `OrderStateStreamRequest` | `OrderStateStreamResponse` |
