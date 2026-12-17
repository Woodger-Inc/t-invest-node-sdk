# Сообщения и типы

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

Типы запросов и ответов из сигнатур методов можно импортировать прямо из пакета. Например, `GetAccountsRequest` — одновременно тип TypeScript и объект с функциями работы с сообщением. При вызове метода SDK сам кодирует запрос и декодирует ответ.

## `DeepPartial<T>`

Методы SDK принимают частичное сообщение. Для вложенных объектов и элементов массивов действуют те же правила. Значения `Date` и `Uint8Array` передаются целиком. При формировании запроса учитывайте обязательные поля конкретного RPC.

```ts
import { AccountStatus, type DeepPartial, type GetAccountsRequest } from '@woodger/t-invest-node-sdk';

const request: DeepPartial<GetAccountsRequest> = {
  status: AccountStatus.ACCOUNT_STATUS_OPEN
};
const { accounts } = await sdk.users.getAccounts(request);
```

## `MessageFns<T>`

| Функции `MessageFns<T>` | Результат |
| --- | --- |
| `create(base?)` и `fromPartial(object)` | Сообщение `T` из `DeepPartial<T>` со значениями по умолчанию для пропущенных полей. |
| `encode(message).finish()` и `decode(bytes)` | Байты protobuf в виде `Uint8Array` и обратное преобразование в `T`. |
| `toJSON(message)` и `fromJSON(object)` | Представление сообщения в виде значения JavaScript для JSON и обратное преобразование в `T`. Для получения строки вызовите `JSON.stringify`. |

```ts
import { GetAccountsRequest } from '@woodger/t-invest-node-sdk';

const message = GetAccountsRequest.create();
const bytes = GetAccountsRequest.encode(message).finish();
const decoded = GetAccountsRequest.decode(bytes);
```

## Представление полей

- Имена полей записаны в `camelCase`. Например, `subscribe_candles_request` в proto соответствует `subscribeCandlesRequest` в `MarketDataRequest`.
- Варианты `oneof` представлены отдельными необязательными полями. В каждой группе `oneof` заполняйте только одно поле. Например, запрос подписки на свечи и `ping` отправляйте в разных сообщениях `MarketDataRequest`.
- Временные метки в сообщениях T-Invest имеют тип `Date` и преобразуются в строки ISO 8601 при вызове `toJSON`. У отдельно экспортируемого `Timestamp` есть поля `seconds` и `nanos`.
- У `Quotation` есть целая часть `units` и миллиардные доли `nano`. У `MoneyValue` к ним добавляется код валюты `currency`.
- Поля `int64` представлены как `number`. Если целое при декодировании protobuf выходит за диапазон от `Number.MIN_SAFE_INTEGER` до `Number.MAX_SAFE_INTEGER`, декодирование завершается ошибкой.
- Для перечислений доступны числовые значения и функции преобразования. Например, `AccountType`, `accountTypeFromJSON` и `accountTypeToJSON`.

Чтобы проверить поля сообщения в установленной версии, перейдите к определению типа в редакторе или откройте декларации пакета через `dist/index.d.ts`. В репозитории есть [полный список экспортов из proto](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/src/bootstrap/generated-exports.ts).

## `Quotation` и `MoneyValue`

Для цены 100,25 целая часть `units` равна 100, а дробная часть `nano` — 250 000 000.

```ts
import { MoneyValue, Quotation } from '@woodger/t-invest-node-sdk';

const price = Quotation.create({ units: 100, nano: 250_000_000 });
const amount = MoneyValue.create({ ...price, currency: 'rub' });
```

[Переход с устаревших полей T-Invest](https://woodger.org/ru/t-invest-node-sdk/examples/deprecated-fields).
