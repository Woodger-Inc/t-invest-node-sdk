# `sdk.orders` · `OrdersService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Обычные торговые заявки. Вызовы `postOrder`, `postOrderAsync`, `replaceOrder` и `cancelOrder` меняют состояние заявок на счёте. Для проверки используйте [песочницу](./sandbox.md).

**Расчёт** · [`getMaxLots`](#getmaxlots) · [`getOrderPrice`](#getorderprice)

**Выставление** · [`postOrder`](#postorder) · [`postOrderAsync`](#postorderasync)

**Состояние** · [`getOrderState`](#getorderstate) · [`getOrders`](#getorders)

**Изменения** · [`replaceOrder`](#replaceorder) · [`cancelOrder`](#cancelorder)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Реквизиты и цену задаёт приложение. В примерах `orderRequestId` — сохранённый UUID конкретного поручения, `orderId` — идентификатор уже выставленной заявки. Для разных поручений нужны разные ключи.

```ts
import { OrderDirection, OrderIdType, OrderType, type Quotation } from '@woodger/t-invest-node-sdk';

declare const accountId: string;
declare const instrumentId: string;
declare const price: Quotation;
declare const orderRequestId: string;
declare const orderId: string;
```

## `getMaxLots`

```ts
getMaxLots(
  request: DeepPartial<GetMaxLotsRequest>,
  options?: TInvestCallOptions
): Promise<GetMaxLotsResponse>;
```

Рассчитывает максимальное число лотов для счёта и инструмента. Можно указать цену `price`. Ответ разделяет лимиты покупки и продажи с учётом маржинального кредитования и без него.

```ts
const { buyLimits, sellLimits } = await sdk.orders.getMaxLots({
  accountId, instrumentId, price
});
```

## `getOrderPrice`

```ts
getOrderPrice(
  request: DeepPartial<GetOrderPriceRequest>,
  options?: TInvestCallOptions
): Promise<GetOrderPriceResponse>;
```

Рассчитывает стоимость заявки по цене за инструмент, направлению и числу лотов. Заявка при этом не выставляется. В ответ входят сумма `totalOrderAmount` и компоненты комиссии.

```ts
const estimate = await sdk.orders.getOrderPrice({
  accountId, instrumentId, price, quantity: 1,
  direction: OrderDirection.ORDER_DIRECTION_BUY
});
```

## `postOrder`

```ts
postOrder(
  request: DeepPartial<PostOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderResponse>;
```

Выставляет торговую заявку. Возвращает идентификатор заявки `orderId`, статус `executionReportStatus` и количество исполненных лотов `lotsExecuted`.

| Поле запроса | Значение |
| --- | --- |
| `accountId`, `instrumentId` | Идентификаторы счёта и инструмента. |
| `quantity` | Число лотов. |
| `direction`, `orderType` | Направление `OrderDirection` и тип заявки `OrderType`. |
| `price`, `priceType` | Цена за инструмент в виде `Quotation` и способ её выражения. |
| `orderId` | Клиентский ключ идемпотентности длиной до 36 символов. В ответе он возвращается в `orderRequestId`, а `orderId` содержит биржевой идентификатор заявки. |
| `timeInForce` | Условие действия заявки. |
| `confirmMarginTrade` | Явное согласие на сделку, которая может привести к непокрытой позиции. |

```ts
const placed = await sdk.orders.postOrder({
  accountId, instrumentId, quantity: 1, price,
  direction: OrderDirection.ORDER_DIRECTION_BUY,
  orderType: OrderType.ORDER_TYPE_LIMIT,
  orderId: orderRequestId
});
```

Для повторной отправки того же поручения используйте исходный ключ. [Наблюдение за заявкой в потоке](https://woodger.org/ru/t-invest-node-sdk/examples/order-state-stream).

## `postOrderAsync`

```ts
postOrderAsync(
  request: DeepPartial<PostOrderAsyncRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderAsyncResponse>;
```

Передаёт поручение на асинхронное выставление. В ответе доступны клиентский ключ `orderRequestId`, текущий статус `executionReportStatus` и при наличии `tradeIntentId`.

```ts
const accepted = await sdk.orders.postOrderAsync({
  accountId, instrumentId, quantity: 1, price,
  direction: OrderDirection.ORDER_DIRECTION_BUY,
  orderType: OrderType.ORDER_TYPE_LIMIT,
  orderId: orderRequestId
});
```

Завершение `Promise` означает получение ответа на запрос. Дальнейшие изменения приходят через [`orderStateStream`](./orders-stream.md#orderstatestream).

## `getOrderState`

```ts
getOrderState(
  request: DeepPartial<GetOrderStateRequest>,
  options?: TInvestCallOptions
): Promise<OrderState>;
```

Возвращает `OrderState` по идентификатору заявки и счёту. Поле `orderIdType` различает биржевой идентификатор и клиентский ключ. Если известна дата выставления в UTC, её можно передать в `orderDate` как `Date`.

```ts
const state = await sdk.orders.getOrderState({
  accountId, orderId, orderIdType: OrderIdType.ORDER_ID_TYPE_EXCHANGE
});
```

Для поиска по клиентскому ключу укажите `orderId: orderRequestId` и `OrderIdType.ORDER_ID_TYPE_REQUEST`.

## `getOrders`

```ts
getOrders(
  request: DeepPartial<GetOrdersRequest>,
  options?: TInvestCallOptions
): Promise<GetOrdersResponse>;
```

Возвращает массив активных заявок `orders` для счёта. В `advancedFilters` можно передать статусы `executionStatus` и период `from`–`to` для заявок текущего дня.

```ts
const { orders } = await sdk.orders.getOrders({ accountId });
```

## `replaceOrder`

```ts
replaceOrder(
  request: DeepPartial<ReplaceOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostOrderResponse>;
```

Заменяет заявку `orderId` новым поручением. Поле `idempotencyKey` относится к замене. Укажите число лотов и новую цену. Сохраните идентификатор из ответа `PostOrderResponse`.

```ts
const replacement = await sdk.orders.replaceOrder({
  accountId, orderId, idempotencyKey: orderRequestId, quantity: 2, price
});
```

## `cancelOrder`

```ts
cancelOrder(
  request: DeepPartial<CancelOrderRequest>,
  options?: TInvestCallOptions
): Promise<CancelOrderResponse>;
```

Запрашивает отмену заявки. Укажите счёт, идентификатор и при необходимости его тип. Поле `time` содержит время отмены.

```ts
const { time } = await sdk.orders.cancelOrder({
  accountId, orderId, orderIdType: OrderIdType.ORDER_ID_TYPE_EXCHANGE
});
```

Отмена вызова через `AbortSignal` не заменяет `cancelOrder`. Статус заявки можно уточнить через [`getOrderState`](#getorderstate).
