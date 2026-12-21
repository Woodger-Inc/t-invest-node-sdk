# Запись и воспроизведение потоков

[Справочник SDK](../sdk-reference.md) · [Потоковые методы](./services/market-data-stream.md) · [Команды CLI](../cli-stream-reference.md#запись-и-воспроизведение)

Функции импортируются из `@woodger/t-invest-node-sdk`. Запись можно передать другому приложению и обработать без токена, подключения к брокеру или экземпляра `TInvestNodeSDK`.

## `recordStream()`

`recordStream(file: string, events: AsyncIterable<unknown>, options?: RecordStreamOptions): Promise<number>`

Последовательно записывает события в UTF-8, по одному JSON-значению на строку. Возвращает число записанных событий. Принимает ответы любого потокового метода SDK. Сохраняет все переданные сообщения, включая подтверждения подписки и `ping`.

В примере `sdk` — [открытый клиент](./client.md), `instrumentId` — идентификатор инструмента.

```ts
import { recordStream, SubscriptionAction } from '@woodger/t-invest-node-sdk';

const signal = AbortSignal.timeout(60_000);
const events = sdk.marketdataStream.marketDataServerSideStream({
  subscribeLastPriceRequest: {
    subscriptionAction: SubscriptionAction.SUBSCRIPTION_ACTION_SUBSCRIBE,
    instruments: [{ instrumentId }]
  }
}, { signal });

const count = await recordStream('data/prices.jsonl', events, {
  maxEvents: 100,
  signal
});
```

| Поле `RecordStreamOptions` | Поведение |
| --- | --- |
| `maxEvents?: number` | Положительное безопасное целое. По достижении лимита функция завершает чтение источника. По умолчанию читает до конца потока. |
| `signal?: AbortSignal` | Отменяет запись. Передайте тот же сигнал в RPC, чтобы прервать ожидание следующего сообщения. |
| `overwrite?: boolean` | По умолчанию создаёт новый файл и возвращает ошибку `EEXIST`, если он уже есть. При `true` пишет во временный файл и заменяет целевой только после успешного завершения. |

Родительские каталоги создаются автоматически. При ошибке или отмене промис отклоняется. В режиме создания нового файла уже записанная часть может остаться на диске. При `overwrite: true` прежний файл сохраняется. Для непрерывного потока в этом режиме задайте предел числа событий, иначе замена будет ждать завершения потока.

## `replayStream()`

`replayStream(file: string, options?: ReplayStreamOptions): AsyncIterable<unknown>`

Читает JSONL по одной строке в исходном порядке без пауз между событиями. Принимает `maxEvents` и `signal`. Выход из цикла закрывает файл. При ошибке JSON чтение останавливается с указанием пути и номера строки, начиная с 1.

Без `decode` функция возвращает результат `JSON.parse`. Чтобы восстановить тип сообщения и поля `Date`, передайте `decode: (value: unknown) => T`. Тогда результат имеет тип `AsyncIterable<T>`.

```ts
import { MarketDataResponse, replayStream } from '@woodger/t-invest-node-sdk';

const events = replayStream('data/prices.jsonl', {
  decode: MarketDataResponse.fromJSON
});

for await (const event of events) {
  if (event.lastPrice) {
    console.log(event.lastPrice.instrumentUid, event.lastPrice.price);
  }
}
```

Для чтения через `MarketDataResponse.fromJSON` подходят записи исходных ответов рыночного потока, в том числе файлы CLI с `--raw`. В обычной записи CLI данные лежат в поле [`payload`](../cli-stream-reference.md#формат-события).
