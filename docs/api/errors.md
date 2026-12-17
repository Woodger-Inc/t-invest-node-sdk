# `SdkError`

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

`SdkError` наследует `Error`. Конструктор `new SdkError(code, message, options)` принимает `SdkErrorCode`, строку сообщения и `SdkErrorOptions`. В параметрах обязателен `source: SdkErrorSource`. Дополнительно можно передать `path?: string` с полным путём RPC, `details?: string` с подробностями и `cause?: unknown` с исходной причиной. Эти поля доступны у ошибки вместе с `name`, `message` и `code`.

## `isSdkError(error, code?)`

Проверяйте `isSdkError(error)` перед обращением к полям ошибки. Вариант `isSdkError(error, SdkErrorCode.Cancelled)` сразу проверяет код и сужает тип в TypeScript до `SdkError<SdkErrorCode.Cancelled>`. Обе формы и `error instanceof SdkError` распознают ошибки из разных копий пакета. Обработчики метаданных и собственный ограничитель могут выбросить обычное исключение.

```ts
import { isSdkError, SdkErrorCode } from '@woodger/t-invest-node-sdk';

try {
  await sdk.users.getAccounts({}, { signal: AbortSignal.timeout(5_000) });
}
catch (error) {
  if (!isSdkError(error, SdkErrorCode.Cancelled) || error.source !== 'abort') {
    throw error;
  }
  console.log('Ожидание прервано', error.path);
}
```

## `SdkErrorCode` и `SdkErrorSource`

Для обработки ошибки проверяйте `code` и `source` вместе. Например, `ResourceExhausted` с источником `sdk` может означать, что входящее сообщение превысило допустимый размер. Тот же код с источником `grpc` может вернуть брокер при исчерпании квоты.

| `source` | Когда возникает | Значения `SdkErrorCode` |
| --- | --- | --- |
| `grpc` | Сервер или транспорт сообщил об ошибке gRPC. | Код статуса gRPC из таблицы ниже. |
| `tls` | SDK распознал ошибку проверки сертификата или имени сервера. | `Unavailable` |
| `abort` | Приложение отменило вызов через `signal`. | `Cancelled` |
| `lifecycle` | Экземпляр закрыт до начала вызова или во время ожидания квоты. | `SdkClosed` (`SDK_CLOSED`) |
| `sdk` | Неверные настройки, отсутствие правила для ограничителя, ошибка преобразования сообщения или слишком большой ответ. | `InvalidArgument`, `UnknownUnaryLimit` (`UNKNOWN_UNARY_LIMIT`), `Internal`, `ResourceExhausted` |

### Коды статусов gRPC

| `SdkErrorCode` | Значение `error.code` | `SdkErrorCode` | Значение `error.code` |
| --- | --- | --- | --- |
| `Cancelled` | `CANCELLED` | `FailedPrecondition` | `FAILED_PRECONDITION` |
| `Unknown` | `UNKNOWN` | `Aborted` | `ABORTED` |
| `InvalidArgument` | `INVALID_ARGUMENT` | `OutOfRange` | `OUT_OF_RANGE` |
| `DeadlineExceeded` | `DEADLINE_EXCEEDED` | `Unimplemented` | `UNIMPLEMENTED` |
| `NotFound` | `NOT_FOUND` | `Internal` | `INTERNAL` |
| `AlreadyExists` | `ALREADY_EXISTS` | `Unavailable` | `UNAVAILABLE` |
| `PermissionDenied` | `PERMISSION_DENIED` | `DataLoss` | `DATA_LOSS` |
| `ResourceExhausted` | `RESOURCE_EXHAUSTED` | `Unauthenticated` | `UNAUTHENTICATED` |

Поля `message` и `details` предназначены для диагностики. Приложение решает, можно ли повторить операцию или восстановить подписку. SDK не повторяет прикладной вызов автоматически. [Обработка ошибок и закрытие SDK](https://woodger.org/ru/t-invest-node-sdk/examples/errors-and-lifecycle).
