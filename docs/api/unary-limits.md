# Квоты одиночных вызовов

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

SDK проверяет локальную квоту перед отправкой одиночного запроса, только если задан `unaryLimiter`. Передача одной таблицы `unaryLimits` не включает ожидание. На потоковые методы эти настройки не действуют.

## `defaultConfig`

В `defaultConfig: TInvestNodeSDKConfig` доступны два поля.

- `unaryLimits` содержит правила по умолчанию. При создании экземпляра SDK копирует их и применяет поверх них `options.unaryLimits`. Последующие изменения таблицы действуют только на новые экземпляры.
- `requireSideEffectConfirmation` по умолчанию равно `true` и относится к [CLI](../cli-reference.md). Приложение вызывает методы SDK без запроса подтверждения.

`UnaryLimits` — другое имя для `TInvestUnaryLimits`, таблицы `Record<string, TInvestUnaryLimit>`. У каждого правила есть два положительных конечных числа — `maxRequests` задаёт число запросов, `windowMs` задаёт длительность окна в миллисекундах.

Правило метода имеет приоритет над общим правилом сервиса. Для `sdk.users.getAccounts` SDK проверяет два ключа по порядку.

1. Полный путь метода `/tinkoff.public.invest.api.contract.v1.UsersService/GetAccounts`.
2. Короткое имя сервиса `UsersService`, если нет правила метода.

## `defineUnaryLimits(definition)`

`defineUnaryLimits(definition: UnaryLimitsDefinition): UnaryLimits` строит такую таблицу из вложенного объекта. Укажите общее правило в `UsersService.default` или правило метода в `UsersService.methods.GetAccounts`. Имя RPC пишите как в proto, с заглавной буквы. Функция возвращает только переданные правила. При создании SDK неизвестный ключ или недопустимое значение квоты приводит к `SdkErrorCode.InvalidArgument`.

```ts
import { defineUnaryLimits } from '@woodger/t-invest-node-sdk';

const unaryLimits = defineUnaryLimits({
  UsersService: {
    methods: {
      GetAccounts: { maxRequests: 10, windowMs: 60_000 }
    }
  }
});
```

Здесь задано правило приложения. [Тарифные квоты T-Invest](https://woodger.org/ru/t-invest-node-sdk/reference/limits) определяет брокер.

## `createInMemoryUnaryLimiter(options?)`

`createInMemoryUnaryLimiter(options?: TInvestInMemoryUnaryLimiterOptions)` возвращает `TInvestUnaryLimiter`. Ограничитель выдаёт разрешения через равные интервалы в порядке поступления запросов для каждой квоты. Доля `quotaShare` по умолчанию равна `1`. Допустимы конечные числа от `0.2` до `1` включительно, при других значениях функция выбрасывает `RangeError`.

Чтобы несколько экземпляров SDK делили квоту в одном процессе, передайте им один объект ограничителя. SDK не закрывает его при вызове `close()`.

```ts
import { createInMemoryUnaryLimiter, TInvestNodeSDK } from '@woodger/t-invest-node-sdk';

const unaryLimiter = createInMemoryUnaryLimiter({ quotaShare: 0.5 });
const sdk = new TInvestNodeSDK({
  token: 'YOUR_TOKEN',
  endpoint: 'invest-public-api.tbank.ru:443',
  unaryLimits,
  unaryLimiter
});
```

В этом фрагменте `unaryLimits` — результат предыдущего вызова `defineUnaryLimits`. После работы [закройте SDK](./client.md#close).

## `TInvestUnaryLimiter.acquire(context)`

Собственный ограничитель реализует `acquire(context: TInvestUnaryLimitContext): Promise<void>`. SDK отправляет запрос на сервер, когда `acquire` успешно завершится. При ошибке запрос на сервер не уйдёт.

| Поле контекста | Что получает ограничитель |
| --- | --- |
| `path: string` | Полный путь вызванного RPC. |
| `quota: TInvestUnaryQuota` | Поля `TInvestUnaryLimit` и строка `bucket`. Одинаковые `bucket` означают общую квоту. Сравнивайте их целиком, формат строки может меняться. |
| `signal: AbortSignal` | Сигнал отмены вызова или закрытия SDK. При его срабатывании прекратите ожидание. |

Если изменить квоту одного метода так, что она будет отличаться от остальных в группе, SDK выделит ему отдельную квоту. Одинаковые переопределения для всех методов группы сохраняют общий `bucket`. Встроенный ограничитель отклоняет запросы с разными параметрами одной и той же квоты.

При отсутствии подходящего правила SDK возвращает `SdkErrorCode.UnknownUnaryLimit` до отправки запроса. Ошибка самого ограничителя передаётся приложению. Локальные правила автоматически не обновляются при смене тарифа.

[Настройка квот и долей](https://woodger.org/ru/t-invest-node-sdk/examples/unary-limits) · [Собственный ограничитель](https://woodger.org/ru/t-invest-node-sdk/examples/custom-unary-limiter).
