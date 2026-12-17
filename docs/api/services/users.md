# `sdk.users` · `UsersService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Счета, сведения о пользователе и переводы. Для портфеля и истории операций есть [`sdk.operations`](./operations.md).

**Счета** · [`getAccounts`](#getaccounts) · [`getBankAccounts`](#getbankaccounts) · [`getAccountValues`](#getaccountvalues) · [`getMarginAttributes`](#getmarginattributes)

**Пользователь** · [`getInfo`](#getinfo) · [`getUserTariff`](#getusertariff)

**Переводы** · [`currencyTransfer`](#currencytransfer) · [`payIn`](#payin)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Для запросов к одному счёту подставьте его `id` из [`getAccounts`](#getaccounts). Для переводов нужны отдельные реквизиты. Вызовы `currencyTransfer` и `payIn` перемещают деньги и не запрашивают подтверждение в терминале.

```ts
import { AccountStatus, AccountValue, type MoneyValue } from '@woodger/t-invest-node-sdk';

const accountId = 'ACCOUNT_ID';
declare const fromAccountId: string;
declare const toAccountId: string;
declare const amount: MoneyValue;
declare const transactionId: string;
```

## `getAccounts`

```ts
getAccounts(
  request: DeepPartial<GetAccountsRequest>,
  options?: TInvestCallOptions
): Promise<GetAccountsResponse>;
```

Возвращает массив `accounts` с идентификаторами, типами, статусами и уровнями доступа к брокерским счетам. Передайте `{}` для запроса без фильтра по статусу.

```ts
const { accounts } = await sdk.users.getAccounts({
  status: AccountStatus.ACCOUNT_STATUS_OPEN
});
```

Массив может быть пустым. [Первый запрос и выбор счёта](https://woodger.org/ru/t-invest-node-sdk/examples/getting-started).

## `getBankAccounts`

```ts
getBankAccounts(
  request: DeepPartial<GetBankAccountsRequest>,
  options?: TInvestCallOptions
): Promise<GetBankAccountsResponse>;
```

Возвращает банковские счета пользователя в `bankAccounts`. У запроса нет полей.

```ts
const { bankAccounts } = await sdk.users.getBankAccounts({});
```

## `getAccountValues`

```ts
getAccountValues(
  request: DeepPartial<GetAccountValuesRequest>,
  options?: TInvestCallOptions
): Promise<GetAccountValuesResponse>;
```

Возвращает выбранные показатели по нескольким счетам. Передайте массив идентификаторов в `accounts` и список показателей `AccountValue` в `values`.

```ts
const { accounts } = await sdk.users.getAccountValues({
  accounts: [accountId],
  values: [AccountValue.ACCOUNT_VALUE_MARGIN_FEE]
});
```

У каждого элемента ответа есть `accountId` и массив `values` с данными по этому счёту.

## `getMarginAttributes`

```ts
getMarginAttributes(
  request: DeepPartial<GetMarginAttributesRequest>,
  options?: TInvestCallOptions
): Promise<GetMarginAttributesResponse>;
```

Возвращает маржинальные показатели счёта `accountId`. Поля `liquidPortfolio`, `startingMargin` и `minimalMargin` содержат стоимость ликвидного портфеля, начальную и минимальную маржу.

```ts
const { liquidPortfolio, startingMargin } = await sdk.users.getMarginAttributes({ accountId });
```

## `getInfo`

```ts
getInfo(
  request: DeepPartial<GetInfoRequest>,
  options?: TInvestCallOptions
): Promise<GetInfoResponse>;
```

Возвращает профиль владельца токена. В `qualStatus` приходит признак квалифицированного инвестора, в `qualifiedForWorkWith` — список доступных категорий инструментов.

```ts
const { userId, tariff, qualStatus } = await sdk.users.getInfo({});
```

## `getUserTariff`

```ts
getUserTariff(
  request: DeepPartial<GetUserTariffRequest>,
  options?: TInvestCallOptions
): Promise<GetUserTariffResponse>;
```

Возвращает ограничения тарифа для одиночных запросов и потоков. В запросе нет параметров.

```ts
const { unaryLimits, streamLimits } = await sdk.users.getUserTariff({});
```

Получение тарифа не меняет [правила ограничителя SDK](../unary-limits.md).

## `currencyTransfer`

```ts
currencyTransfer(
  request: DeepPartial<CurrencyTransferRequest>,
  options?: TInvestCallOptions
): Promise<CurrencyTransferResponse>;
```

Переводит деньги между брокерскими счетами. Укажите счёт списания, счёт зачисления и сумму с валютой. Поле `transactionId` принимает UUID поручения для идемпотентности.

```ts
await sdk.users.currencyTransfer({
  fromAccountId, toAccountId, amount, transactionId
});
```

В ответе нет полей. Для повторной отправки одного и того же поручения сохраняйте его `transactionId`.

## `payIn`

```ts
payIn(
  request: DeepPartial<PayInRequest>,
  options?: TInvestCallOptions
): Promise<PayInResponse>;
```

Пополняет брокерский счёт `toAccountId` с банковского счёта `fromAccountId`. Сумма `amount` включает валюту. В ответе нет полей.

```ts
await sdk.users.payIn({ fromAccountId, toAccountId, amount });
```
