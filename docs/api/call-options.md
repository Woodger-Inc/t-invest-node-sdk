# `TInvestCallOptions`

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

Все поля `TInvestCallOptions` необязательны и действуют в пределах одного вызова. Передайте их вторым аргументом после запроса.

| Поле | Тип | Действие |
| --- | --- | --- |
| `signal` | `AbortSignal` | Отменяет ожидание локальной квоты или уже отправленный вызов. Для ограничения времени можно передать `AbortSignal.timeout(5000)`. |
| `metadata` | `TInvestMetadata` | SDK копирует метаданные вызова. При совпадении ключей приоритет у заголовков, которые задал экземпляр SDK. |
| `onHeader` | `(header: TInvestMetadata) => void` | Получает начальные метаданные ответа. |
| `onTrailer` | `(trailer: TInvestMetadata) => void` | Получает завершающие метаданные ответа. |

```ts
const result = await sdk.users.getAccounts({}, {
  signal: AbortSignal.timeout(5_000),
  onHeader(header) {
    console.log(header.get('x-request-id'));
  }
});
```

Если срок ожидания истёк и сигнал прервал вызов, SDK возвращает [`SdkErrorCode.Cancelled`](./errors.md) с `source: 'abort'`. Код `DeadlineExceeded` может прийти от gRPC.

Синхронное исключение из `onHeader` или `onTrailer` прерывает вызов. Приложение получает исходное исключение при ожидании ответа или чтении потока. SDK не ждёт завершения асинхронных обработчиков.

## `TInvestMetadata` и `TInvestMetadataValue<Key>`

`TInvestMetadata` — интерфейс. Ему соответствует, например, `new Metadata()` из `nice-grpc`. Тип `TInvestMetadataValue<Key>` для ключа с окончанием `-bin` без учёта регистра равен `Uint8Array`, для других строковых литералов — `string`. Для ключа общего типа `string` возможны оба варианта.

- `set(key, value)` заменяет значения одним значением или массивом, `append(key, value)` добавляет одно. Оба метода возвращают объект метаданных.
- `get(key)` возвращает значение или `undefined`, `getAll(key)` — массив значений, `has(key)` — `boolean`.
- `delete(key)` удаляет ключ и возвращает `void`. При обходе через `for...of` каждая пара содержит ключ и массив значений.

```ts
import { Metadata } from 'nice-grpc';
import type { TInvestMetadata } from '@woodger/t-invest-node-sdk';

const metadata: TInvestMetadata = new Metadata();
metadata.set('x-trace-id', 'demo');
metadata.append('x-trace-bin', Uint8Array.of(1, 2));
await sdk.users.getAccounts({}, { metadata });
```

[Пример с метаданными, отменой и обработкой ответа](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls#передать-параметры-отдельного-вызова).
