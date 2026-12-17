# `sdk.ordersStream` · `OrdersStreamService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Сделки и изменения состояния заявок по счетам из `accounts`. В обоих потоках возможны сообщения `subscription` и `ping`. Интервал проверки связи задаётся в миллисекундах от 5 000 до 60 000. По умолчанию он равен 60 000.

**Потоки** · [`tradesStream`](#tradesstream) · [`orderStateStream`](#orderstatestream)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Задайте [идентификатор счёта](./users.md#getaccounts). Передайте `signal` в вызов, чтобы управлять временем чтения. [Чтение и отмена потока](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation).

```ts
const accountId = 'ACCOUNT_ID';
const controller = new AbortController();
const { signal } = controller;
```

## `tradesStream`

```ts
tradesStream(
  request: DeepPartial<TradesStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<TradesStreamResponse>;
```

Передаёт сделки по заявке в `orderTrades`. В этом запросе поле интервала называется `pingDelayMs`.

```ts
const events = sdk.ordersStream.tradesStream({ accounts: [accountId], pingDelayMs: 15_000 }, { signal });
for await (const { orderTrades } of events) {
  if (orderTrades) {
    console.log(orderTrades.orderId, orderTrades.trades);
  }
}
```

## `orderStateStream`

```ts
orderStateStream(
  request: DeepPartial<OrderStateStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<OrderStateStreamResponse>;
```

Передаёт изменения обычных заявок в `orderState`, стоп-заявок — в `stopOrderState`. Для интервала используйте `pingDelayMillis`.

```ts
const events = sdk.ordersStream.orderStateStream({
  accounts: [accountId], pingDelayMillis: 15_000
}, { signal });
for await (const { orderState } of events) {
  if (orderState) {
    console.log(orderState.orderRequestId, orderState.executionReportStatus);
  }
}
```

Чтобы отобрать события по ключу, переданному в `postOrder`, сравнивайте `orderState.orderRequestId` с этим ключом. [Наблюдение за одной заявкой](https://woodger.org/ru/t-invest-node-sdk/examples/order-state-stream).
