# `sdk.sandbox` · `SandboxService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Тестовые счета и операции. Для песочницы используйте её токен и адрес `sandbox-invest-public-api.tbank.ru:443`. Методы с теми же типами сообщений, что у основных сервисов, выполняют отдельные RPC сервиса `SandboxService`. [Полный цикл заявки в песочнице](https://woodger.org/ru/t-invest-node-sdk/examples/sandbox-orders).

**Счета** · [`openSandboxAccount`](#opensandboxaccount) · [`getSandboxAccounts`](#getsandboxaccounts) · [`sandboxPayIn`](#sandboxpayin) · [`closeSandboxAccount`](#closesandboxaccount)

**Портфель** · [`getSandboxPortfolio`](#getsandboxportfolio) · [`getSandboxPositions`](#getsandboxpositions) · [`getSandboxWithdrawLimits`](#getsandboxwithdrawlimits)

**История** · [`getSandboxOperations`](#getsandboxoperations) · [`getSandboxOperationsByCursor`](#getsandboxoperationsbycursor)

**Расчёт** · [`getSandboxMaxLots`](#getsandboxmaxlots) · [`getSandboxOrderPrice`](#getsandboxorderprice)

**Заявки** · [`postSandboxOrder`](#postsandboxorder) · [`postSandboxOrderAsync`](#postsandboxorderasync) · [`getSandboxOrders`](#getsandboxorders) · [`getSandboxOrderState`](#getsandboxorderstate) · [`replaceSandboxOrder`](#replacesandboxorder) · [`cancelSandboxOrder`](#cancelsandboxorder)

**Стоп-заявки** · [`postSandboxStopOrder`](#postsandboxstoporder) · [`getSandboxStopOrders`](#getsandboxstoporders) · [`cancelSandboxStopOrder`](#cancelsandboxstoporder)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Фрагменты независимы. Идентификаторы счёта и заявок берите из ответов песочницы. Для каждого нового поручения задавайте отдельный UUID в `orderRequestId`.

```ts
import {
  OrderDirection, OrderType, StopOrderDirection, StopOrderExpirationType, StopOrderType
} from '@woodger/t-invest-node-sdk';

const accountId = 'SANDBOX_ACCOUNT_ID';
const instrumentId = 'INSTRUMENT_UID';
const price = { units: 100, nano: 250_000_000 };
const stopPrice = { units: 101, nano: 0 };
declare const orderRequestId: string;
declare const orderId: string;
declare const stopOrderId: string;
```

## `openSandboxAccount`

```ts
openSandboxAccount(
  request: DeepPartial<OpenSandboxAccountRequest>,
  options?: TInvestCallOptions
): Promise<OpenSandboxAccountResponse>;
```

Создаёт тестовый счёт и возвращает его `accountId`. Имя счёта `name` можно опустить.

```ts
const opened = await sdk.sandbox.openSandboxAccount({ name: 'SDK example' });
```

## `getSandboxAccounts`

```ts
getSandboxAccounts(
  request: DeepPartial<GetAccountsRequest>,
  options?: TInvestCallOptions
): Promise<GetAccountsResponse>;
```

Возвращает тестовые счета в `accounts`. Передайте `status` типа `AccountStatus`, чтобы выбрать счета в определённом состоянии.

```ts
const { accounts } = await sdk.sandbox.getSandboxAccounts({});
```

## `sandboxPayIn`

```ts
sandboxPayIn(
  request: DeepPartial<SandboxPayInRequest>,
  options?: TInvestCallOptions
): Promise<SandboxPayInResponse>;
```

Пополняет тестовый счёт. В `amount` передайте сумму с валютой. Ответ содержит баланс `balance` после пополнения.

```ts
const { balance } = await sdk.sandbox.sandboxPayIn({
  accountId, amount: { currency: 'rub', units: 100_000, nano: 0 }
});
```

## `closeSandboxAccount`

```ts
closeSandboxAccount(
  request: DeepPartial<CloseSandboxAccountRequest>,
  options?: TInvestCallOptions
): Promise<CloseSandboxAccountResponse>;
```

Закрывает тестовый счёт `accountId`. В ответе нет полей. Вызов `sdk.close()` закрывает только канал SDK и оставляет счёт открытым.

```ts
await sdk.sandbox.closeSandboxAccount({ accountId });
```

## `getSandboxPortfolio`

```ts
getSandboxPortfolio(
  request: DeepPartial<PortfolioRequest>,
  options?: TInvestCallOptions
): Promise<PortfolioResponse>;
```

Возвращает оценку портфеля тестового счёта и массив `positions`. Через `currency` можно задать валюту оценки.

```ts
const { totalAmountPortfolio, positions } = await sdk.sandbox.getSandboxPortfolio({ accountId });
```

## `getSandboxPositions`

```ts
getSandboxPositions(
  request: DeepPartial<PositionsRequest>,
  options?: TInvestCallOptions
): Promise<PositionsResponse>;
```

Возвращает остатки денег и инструментов тестового счёта. Заблокированные суммы передаются в `blocked`.

```ts
const { money, securities, blocked } = await sdk.sandbox.getSandboxPositions({ accountId });
```

## `getSandboxWithdrawLimits`

```ts
getSandboxWithdrawLimits(
  request: DeepPartial<WithdrawLimitsRequest>,
  options?: TInvestCallOptions
): Promise<WithdrawLimitsResponse>;
```

Возвращает доступные и заблокированные суммы на тестовом счёте с разбивкой по валютам.

```ts
const { money, blocked } = await sdk.sandbox.getSandboxWithdrawLimits({ accountId });
```

## `getSandboxOperations`

```ts
getSandboxOperations(
  request: DeepPartial<OperationsRequest>,
  options?: TInvestCallOptions
): Promise<OperationsResponse>;
```

Возвращает операции тестового счёта за период. Даты `from` и `to` передаются объектами `Date`.

```ts
const to = new Date();
const from = new Date(to.getTime() - 60 * 60 * 1000);
const { operations } = await sdk.sandbox.getSandboxOperations({ accountId, from, to });
```

## `getSandboxOperationsByCursor`

```ts
getSandboxOperationsByCursor(
  request: DeepPartial<GetOperationsByCursorRequest>,
  options?: TInvestCallOptions
): Promise<GetOperationsByCursorResponse>;
```

Возвращает одну страницу `items` истории тестового счёта. Для продолжения передайте `nextCursor` в поле `cursor` следующего запроса, если `hasNext` равен `true`.

```ts
const page = await sdk.sandbox.getSandboxOperationsByCursor({ accountId, limit: 50 });
```

[Параметры запроса с курсором](./operations.md#getoperationsbycursor).

## `getSandboxMaxLots`

```ts
getSandboxMaxLots(
  request: DeepPartial<GetMaxLotsRequest>,
  options?: TInvestCallOptions
): Promise<GetMaxLotsResponse>;
```

Рассчитывает доступное число лотов для покупки и продажи инструмента на тестовом счёте. Можно задать цену `price`.

```ts
const { buyLimits, sellLimits } = await sdk.sandbox.getSandboxMaxLots({ accountId, instrumentId, price });
```

## `getSandboxOrderPrice`

```ts
getSandboxOrderPrice(
  request: DeepPartial<GetOrderPriceRequest>,
  options?: TInvestCallOptions
): Promise<GetOrderPriceResponse>;
```

Рассчитывает стоимость и комиссии тестовой заявки по цене, направлению и числу лотов. Заявка при расчёте не создаётся.

```ts
const { totalOrderAmount } = await sdk.sandbox.getSandboxOrderPrice({
  accountId, instrumentId, price, quantity: 1,
  direction: OrderDirection.ORDER_DIRECTION_BUY
});
```

## `postSandboxOrder`

```ts
postSandboxOrder(
  request: DeepPartial<PostOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderResponse>;
```

Выставляет тестовую заявку. В `orderId` запроса передайте клиентский ключ. В ответе сохраните `orderId` заявки для проверки состояния и отмены.

```ts
const placed = await sdk.sandbox.postSandboxOrder({
  accountId, instrumentId, quantity: 1, price,
  direction: OrderDirection.ORDER_DIRECTION_BUY,
  orderType: OrderType.ORDER_TYPE_LIMIT,
  orderId: orderRequestId
});
```

[Поля запроса PostOrderRequest](./orders.md#postorder).

## `postSandboxOrderAsync`

```ts
postSandboxOrderAsync(
  request: DeepPartial<PostOrderAsyncRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderAsyncResponse>;
```

Принимает поручение на асинхронное выставление в песочнице. Для сопоставления со статусом используйте `orderRequestId` из ответа.

```ts
const accepted = await sdk.sandbox.postSandboxOrderAsync({
  accountId, instrumentId, quantity: 1, price,
  direction: OrderDirection.ORDER_DIRECTION_BUY,
  orderType: OrderType.ORDER_TYPE_LIMIT,
  orderId: orderRequestId
});
```

## `getSandboxOrders`

```ts
getSandboxOrders(
  request: DeepPartial<GetOrdersRequest>,
  options?: TInvestCallOptions
): Promise<GetOrdersResponse>;
```

Возвращает активные заявки тестового счёта в массиве `orders`. Дополнительные условия задаются в `advancedFilters`.

```ts
const { orders } = await sdk.sandbox.getSandboxOrders({ accountId });
```

## `getSandboxOrderState`

```ts
getSandboxOrderState(
  request: DeepPartial<GetOrderStateRequest>,
  options?: TInvestCallOptions
): Promise<OrderState>;
```

Возвращает состояние тестовой заявки по `orderId`. Для поиска по клиентскому ключу задайте `orderIdType`. Поле `orderDate` принимает дату выставления в UTC.

```ts
const state = await sdk.sandbox.getSandboxOrderState({ accountId, orderId });
```

## `replaceSandboxOrder`

```ts
replaceSandboxOrder(
  request: DeepPartial<ReplaceOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderResponse>;
```

Заменяет тестовую заявку. Передайте идентификатор старой заявки и отдельный ключ идемпотентности замены. Идентификатор новой заявки приходит в `orderId` ответа.

```ts
const replacement = await sdk.sandbox.replaceSandboxOrder({
  accountId, orderId, idempotencyKey: orderRequestId, quantity: 2, price
});
```

## `cancelSandboxOrder`

```ts
cancelSandboxOrder(
  request: DeepPartial<CancelOrderRequest>,
  options?: TInvestCallOptions
): Promise<CancelOrderResponse>;
```

Запрашивает отмену тестовой заявки по `orderId`. В ответе доступно время отмены `time`.

```ts
const { time } = await sdk.sandbox.cancelSandboxOrder({ accountId, orderId });
```

## `postSandboxStopOrder`

```ts
postSandboxStopOrder(
  request: DeepPartial<PostStopOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostStopOrderResponse>;
```

Выставляет стоп-заявку в песочнице. В ответе `stopOrderId` нужен для отмены, `orderRequestId` позволяет найти поручение по клиентскому ключу.

```ts
const result = await sdk.sandbox.postSandboxStopOrder({
  accountId, instrumentId, quantity: 1, price, stopPrice,
  direction: StopOrderDirection.STOP_ORDER_DIRECTION_SELL,
  stopOrderType: StopOrderType.STOP_ORDER_TYPE_STOP_LIMIT,
  expirationType: StopOrderExpirationType.STOP_ORDER_EXPIRATION_TYPE_GOOD_TILL_CANCEL,
  orderId: orderRequestId
});
```

[Цена активации и срок действия](./stop-orders.md#poststoporder).

## `getSandboxStopOrders`

```ts
getSandboxStopOrders(
  request: DeepPartial<GetStopOrdersRequest>,
  options?: TInvestCallOptions
): Promise<GetStopOrdersResponse>;
```

Возвращает массив `stopOrders` для тестового счёта. Можно задать период и фильтр `status`.

```ts
const { stopOrders } = await sdk.sandbox.getSandboxStopOrders({ accountId });
```

## `cancelSandboxStopOrder`

```ts
cancelSandboxStopOrder(
  request: DeepPartial<CancelStopOrderRequest>,
  options?: TInvestCallOptions
): Promise<CancelStopOrderResponse>;
```

Отменяет тестовую стоп-заявку. Передайте `stopOrderId` из ответа на выставление. В `time` возвращается время отмены.

```ts
const { time } = await sdk.sandbox.cancelSandboxStopOrder({ accountId, stopOrderId });
```
