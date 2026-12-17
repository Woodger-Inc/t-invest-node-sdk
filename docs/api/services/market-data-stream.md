# `sdk.marketdataStream` · `MarketDataStreamService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Рыночные подписки. У обоих методов один тип входящих событий `MarketDataResponse`. Сообщение может содержать подтверждение подписки, рыночные данные или `ping`. Для изменения подписок без открытия нового потока используйте `marketDataStream`.

**Подписки** · [`marketDataServerSideStream`](#marketdataserversidestream) · [`marketDataStream`](#marketdatastream)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Для каждого фрагмента задайте идентификатор инструмента и создайте свой контроллер. Вызов `controller.abort()` прерывает чтение. Ошибки обрабатывайте вокруг всего цикла `for await...of`.

```ts
import { SubscriptionAction, SubscriptionInterval } from '@woodger/t-invest-node-sdk';

const instrumentId = 'INSTRUMENT_UID';
const controller = new AbortController();
const { signal } = controller;
```

## `marketDataServerSideStream`

```ts
marketDataServerSideStream(
  request: DeepPartial<MarketDataServerSideStreamRequest>,
  options?: TInvestCallOptions
): AsyncIterable<MarketDataResponse>;
```

Открывает поток ответов по одному запросу. В `subscribeCandlesRequest` укажите действие и список инструментов с интервалами. Поле `waitingClose` позволяет дождаться закрытия свечи.

```ts
const events = sdk.marketdataStream.marketDataServerSideStream({
  subscribeCandlesRequest: {
    subscriptionAction: SubscriptionAction.SUBSCRIPTION_ACTION_SUBSCRIBE,
    instruments: [{ instrumentId, interval: SubscriptionInterval.SUBSCRIPTION_INTERVAL_ONE_MINUTE }],
    waitingClose: true
  }
}, { signal });

for await (const event of events) {
  if (event.candle) {
    console.log(event.candle);
  }
}
```

Результат подписки приходит в `subscribeCandlesResponse`. [Серверный поток и его завершение](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation#открыть-серверный-поток).

## `marketDataStream`

```ts
marketDataStream(
  request: AsyncIterable<DeepPartial<MarketDataRequest>>,
  options?: TInvestCallOptions
): AsyncIterable<MarketDataResponse>;
```

Принимает асинхронную последовательность запросов и возвращает поток событий. В каждом `MarketDataRequest` заполняйте один вариант `oneof`. Пример подписывается на цены и запрашивает перечень подписок.

```ts
async function* requests() {
  yield {
    subscribeLastPriceRequest: {
      subscriptionAction: SubscriptionAction.SUBSCRIPTION_ACTION_SUBSCRIBE,
      instruments: [{ instrumentId }]
    }
  };
  yield { getMySubscriptions: {} };
}

const events = sdk.marketdataStream.marketDataStream(requests(), { signal });
for await (const event of events) {
  if (event.lastPrice) {
    console.log(event.lastPrice);
  }
}
```

Чтобы изменить подписку, отправьте следующее сообщение через ту же последовательность запросов. [Подписка и отписка во время чтения](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation#изменить-подписку-во-время-чтения).
