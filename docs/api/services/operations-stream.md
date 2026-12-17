# `sdk.operationsStream` · `OperationsStreamService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Обновления по счетам из массива `accounts`. Отдельные сообщения содержат сведения о подписках в `subscriptions` и проверку связи в `ping`. Частоту проверок можно настроить через `pingSettings`.

**Потоки** · [`portfolioStream`](#portfoliostream) · [`positionsStream`](#positionsstream) · [`operationsStream`](#operationsstream)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Задайте [идентификатор счёта](./users.md#getaccounts). Передайте `signal` в вызов, чтобы управлять временем чтения. [Чтение и отмена потока](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation).

```ts
const accountId = 'ACCOUNT_ID';
const controller = new AbortController();
const { signal } = controller;
```

## `portfolioStream`

```ts
portfolioStream(
  request: DeepPartial<PortfolioStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<PortfolioStreamResponse>;
```

Передаёт обновления оценки портфеля в поле `portfolio`. Для разовой оценки используйте [`getPortfolio`](./operations.md#getportfolio).

```ts
const events = sdk.operationsStream.portfolioStream({ accounts: [accountId] }, { signal });
for await (const { portfolio } of events) {
  if (portfolio) {
    console.log(portfolio.totalAmountPortfolio);
  }
}
```

## `positionsStream`

```ts
positionsStream(
  request: DeepPartial<PositionsStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<PositionsStreamResponse>;
```

Передаёт изменения позиций в `position`. Опция `withInitialPositions` запрашивает дополнительно исходные позиции. Они приходят в отдельном поле `initialPositions`.

```ts
const events = sdk.operationsStream.positionsStream({
  accounts: [accountId], withInitialPositions: true
}, { signal });
for await (const { initialPositions, position } of events) {
  if (initialPositions) {
    console.log(initialPositions);
  }
  if (position) {
    console.log(position);
  }
}
```

## `operationsStream`

```ts
operationsStream(
  request: DeepPartial<OperationsStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<OperationsStreamResponse>;
```

Передаёт события по операциям в поле `operation`. Для загрузки истории используйте [`getOperationsByCursor`](./operations.md#getoperationsbycursor).

```ts
const events = sdk.operationsStream.operationsStream({ accounts: [accountId] }, { signal });
for await (const { operation } of events) {
  if (operation) {
    console.log(operation);
  }
}
```
