# Публичный контракт SDK

> Type: Reference. [Публичные экспорты](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/index.ts) и [сигнатуры методов](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/application/dto/t-invest-services.ts) пакета `@woodger/t-invest-node-sdk`.

Импортируйте классы, функции и типы из `@woodger/t-invest-node-sdk`. Для работы нужен Node.js 24.8.0 или новее. В справочнике `sdk` обозначает экземпляр [`TInvestNodeSDK`](./api/client.md).

[Установка и первый запрос](../readme.md#установить-модуль) · [Примеры на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples) · [CLI и MCP](./cli-reference.md)

## Классы, функции и типы

| Интерфейс | Что описано |
| --- | --- |
| [`TInvestNodeSDK`](./api/client.md) | Конструктор, `TInvestOptions`, `TInvestTlsOptions`, клиенты сервисов и [`close()`](./api/client.md#close). |
| [`TInvestCallOptions`](./api/call-options.md) | `AbortSignal`, `TInvestMetadata`, `TInvestMetadataValue`, `onHeader` и `onTrailer`. |
| [`recordStream()` и `replayStream()`](./api/stream-recording.md) | Запись и чтение JSONL, `RecordStreamOptions` и `ReplayStreamOptions`. |
| [`SdkError`](./api/errors.md) | `isSdkError()`, `SdkErrorCode`, `SdkErrorSource` и `SdkErrorOptions`. |
| [`defaultConfig`](./api/unary-limits.md) | `TInvestNodeSDKConfig`, `defineUnaryLimits()`, `createInMemoryUnaryLimiter()` и `TInvestUnaryLimiter`. |
| [Типы сообщений](./api/messages.md) | `DeepPartial<T>`, `MessageFns<T>`, даты, суммы, перечисления и преобразование в JSON. |
| [`*ServiceDefinition`](./api/service-definitions.md) | Описания RPC и типы `*ServiceImplementation` для сервера `nice-grpc`. |

## Сервисы и методы

SDK предоставляет 107 методов через 11 свойств `TInvestNodeSDK`. Чтобы получить имя метода, замените первую букву имени RPC на строчную. Например, `OrdersService/PostOrderAsync` соответствует [`sdk.orders.postOrderAsync`](./api/services/orders.md#postorderasync). По [правилам вызова](#вызов-метода) это одиночный запрос с результатом `Promise<PostOrderAsyncResponse>`.

| Свойство SDK | Интерфейс | Данные | Методов |
| --- | --- | --- | ---: |
| [`sdk.users`](./api/services/users.md) | `UsersService` | Счета и профиль | 8 |
| [`sdk.instruments`](./api/services/instruments.md) | `InstrumentsService` | Инструменты | 43 |
| [`sdk.marketData`](./api/services/market-data.md) | `MarketDataService` | Рыночные данные | 9 |
| [`sdk.operations`](./api/services/operations.md) | `OperationsService` | Портфель и операции | 7 |
| [`sdk.orders`](./api/services/orders.md) | `OrdersService` | Заявки | 8 |
| [`sdk.stopOrders`](./api/services/stop-orders.md) | `StopOrdersService` | Стоп-заявки | 3 |
| [`sdk.sandbox`](./api/services/sandbox.md) | `SandboxService` | Песочница | 20 |
| [`sdk.signals`](./api/services/signals.md) | `SignalService` | Стратегии и сигналы | 2 |
| [`sdk.marketdataStream`](./api/services/market-data-stream.md) | `MarketDataStreamService` | Потоки рыночных данных | 2 |
| [`sdk.operationsStream`](./api/services/operations-stream.md) | `OperationsStreamService` | Потоки портфеля и операций | 3 |
| [`sdk.ordersStream`](./api/services/orders-stream.md) | `OrdersStreamService` | Потоки заявок и сделок | 2 |

Обратите внимание на регистр в `sdk.marketData` и `sdk.marketdataStream`. Старые имена `sdk.marketdata` и `sdk.stoporders` при обращении из JavaScript приводят к `SdkErrorCode.InvalidArgument`. Используйте `sdk.marketData` и `sdk.stopOrders`.

## Вызов метода

На странице сервиса у каждого метода есть сигнатура TypeScript и отдельный пример вызова. В начале страницы указаны общие для фрагментов импорты и переменные. Объявления `declare const` показывают типы значений, которые предоставляет ваше приложение.

Первый аргумент содержит запрос или последовательность запросов. Второй — необязательные [параметры вызова](./api/call-options.md) `options?: TInvestCallOptions`. В таблице `Request` и `Response` обозначают типы отдельных сообщений.

| Вид RPC | Первый аргумент | Результат |
| --- | --- | --- |
| Одиночный запрос (100 методов) | `DeepPartial<Request>` | `Promise<Response>` |
| Поток ответов (6 методов) | `DeepPartial<Request>` | `AsyncIterable<Response>` |
| Двунаправленный поток (1 метод) | `AsyncIterable<DeepPartial<Request>>` | `AsyncIterable<Response>` |

Например, [`sdk.users.getAccounts`](./api/services/users.md#getaccounts) принимает `DeepPartial<GetAccountsRequest>` и возвращает `Promise<GetAccountsResponse>`. Чтобы получить список счетов без фильтра по статусу, передайте `{}`.

```ts
import type { GetAccountsResponse, TInvestNodeSDK } from '@woodger/t-invest-node-sdk';

export function loadAccounts(sdk: TInvestNodeSDK, signal: AbortSignal): Promise<GetAccountsResponse> {
  return sdk.users.getAccounts({}, { signal });
}
```

Потоки читайте через `for await...of`. Оберните в `try...catch` весь цикл, поскольку ошибка может возникнуть при чтении очередного сообщения. В двунаправленный [`sdk.marketdataStream.marketDataStream`](./api/services/market-data-stream.md#marketdatastream) можно передавать новые запросы на подписку и отписку по мере работы. [Пример чтения и отмены потока](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation).

Т-Банк описывает сервисы, RPC и поля сообщений в proto-файлах. В [`contracts/upstream.json`](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/contracts/upstream.json) указан коммит, из которого взяты контракты для сборки SDK. Поля запросов и ответов для установленной версии доступны в [декларациях TypeScript](./api/messages.md).
