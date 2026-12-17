# `TInvestNodeSDK`

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

## `new TInvestNodeSDK(options)`

`new TInvestNodeSDK(options: TInvestOptions)` создаёт один gRPC-канал. SDK создаёт клиент каждого сервиса при первом обращении к свойству. Повторные обращения возвращают тот же клиент.

```ts
import { TInvestNodeSDK } from '@woodger/t-invest-node-sdk';

const sdk = new TInvestNodeSDK({
  token: 'YOUR_TOKEN',
  endpoint: 'invest-public-api.tbank.ru:443',
  appName: 'my-application'
});
```

Приложение передаёт настройки напрямую в конструктор. Переменные окружения для [CLI](../cli-reference.md) сам класс не читает.

## `TInvestOptions`

| Поле `TInvestOptions` | Тип | Назначение |
| --- | --- | --- |
| `token` | `string` | Обязательный токен из печатных символов ASCII. Передайте его без префикса `Bearer`. SDK добавит префикс в заголовке `authorization`. |
| `endpoint` | `string` | Обязательный адрес сервера в виде `host:port`. |
| `appName?` | `string` | Имя приложения из печатных символов ASCII для `x-app-name`. При пустой строке SDK пропускает заголовок. |
| `useSsl?` | `boolean` | По умолчанию `true`. При `false` канал передаёт данные без шифрования. |
| `tls?` | `TInvestTlsOptions` | При включённом TLS поле `rootCertificates?: Buffer` с сертификатами в формате PEM полностью заменяет встроенный набор доверенных сертификатов. См. [настройки TLS](../tls-policy.md). |
| `unaryLimiter?` | `TInvestUnaryLimiter` | Ограничитель для одиночных запросов. По умолчанию SDK отправляет их без ожидания локальной квоты. |
| `unaryLimits?` | `TInvestUnaryLimits` | Переопределения [квот](./unary-limits.md) для этого экземпляра. |

Если `token` или `endpoint` пусты либо содержат одни пробелы, конструктор синхронно выбрасывает [`SdkError`](./errors.md) с кодом `SdkErrorCode.InvalidArgument`. Таким же образом он отклоняет устаревшую опцию `trackLimits`. Для ограничения частоты запросов передайте `unaryLimiter`.

Максимальный размер одного входящего сообщения — 4 194 304 байта. Лимит действует для всего канала и не меняется через `TInvestOptions`.

## `TInvestTlsOptions`

В `tls.rootCertificates` передавайте содержимое PEM-файла. При `useSsl: false` SDK игнорирует настройки TLS. [Подключение со своим сертификатом](https://woodger.org/ru/t-invest-node-sdk/reference/tls#передать-сертификаты-для-своего-сервера).

## `close()`

`sdk.close(): void` закрывает общий канал. Его можно вызывать повторно. После закрытия обращение к свойству сервиса и новый вызов через ранее сохранённый клиент приводят к `SdkErrorCode.SdkClosed`.

При закрытии SDK отменяет ожидание локальной квоты. Для вызовов, которые уже ушли на сервер, используйте их собственный `AbortSignal`. Дождитесь завершения запросов и чтения потоков, затем вызовите `close()` в `finally`. Отмена RPC не отзывает принятую брокером заявку.

```ts
try {
  const { accounts } = await sdk.users.getAccounts({});
  console.log(accounts);
}
finally {
  sdk.close();
}
```

Вызов `close()` не ждёт завершения активных запросов. Для следующего подключения создайте новый экземпляр. [Отмена вызова и завершение работы](https://woodger.org/ru/t-invest-node-sdk/examples/errors-and-lifecycle).
