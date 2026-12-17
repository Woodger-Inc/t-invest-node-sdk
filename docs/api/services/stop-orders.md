# `sdk.stopOrders` · `StopOrdersService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Стоп-заявки используют собственные идентификаторы. Для биржевых заявок, выставленных после срабатывания условия, есть [`sdk.orders`](./orders.md).

**Методы** · [`postStopOrder`](#poststoporder) · [`getStopOrders`](#getstoporders) · [`cancelStopOrder`](#cancelstoporder)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Подставьте реквизиты и цены из приложения. Выставление и отмена изменяют состояние счёта. Для тестов используйте [`sdk.sandbox`](./sandbox.md#postsandboxstoporder).

```ts
import {
  StopOrderDirection, StopOrderExpirationType, StopOrderType, type Quotation
} from '@woodger/t-invest-node-sdk';

declare const accountId: string;
declare const instrumentId: string;
declare const price: Quotation;
declare const stopPrice: Quotation;
declare const orderRequestId: string;
declare const stopOrderId: string;
```

## `postStopOrder`

```ts
postStopOrder(
  request: DeepPartial<PostStopOrderRequest>,
  options?: TInvestCallOptions
): Promise<PostStopOrderResponse>;
```

Выставляет стоп-заявку. В `orderId` передайте клиентский ключ идемпотентности. В ответе `stopOrderId` идентифицирует саму стоп-заявку, `orderRequestId` — поручение клиента.

```ts
const result = await sdk.stopOrders.postStopOrder({
  accountId, instrumentId, quantity: 1, price, stopPrice,
  direction: StopOrderDirection.STOP_ORDER_DIRECTION_SELL,
  stopOrderType: StopOrderType.STOP_ORDER_TYPE_STOP_LIMIT,
  expirationType: StopOrderExpirationType.STOP_ORDER_EXPIRATION_TYPE_GOOD_TILL_CANCEL,
  orderId: orderRequestId
});
```

В примере `stopPrice` задаёт условие активации, `price` — лимитную цену дочерней заявки. Для срока действия `STOP_ORDER_EXPIRATION_TYPE_GOOD_TILL_DATE` укажите `expireDate` в UTC.

## `getStopOrders`

```ts
getStopOrders(
  request: DeepPartial<GetStopOrdersRequest>,
  options?: TInvestCallOptions
): Promise<GetStopOrdersResponse>;
```

Возвращает массив `stopOrders` по счёту. Для отбора по статусу укажите `status` типа `StopOrderStatusOption`, для периода — `from` и `to`.

```ts
const { stopOrders } = await sdk.stopOrders.getStopOrders({ accountId });
```

## `cancelStopOrder`

```ts
cancelStopOrder(
  request: DeepPartial<CancelStopOrderRequest>,
  options?: TInvestCallOptions
): Promise<CancelStopOrderResponse>;
```

Отменяет стоп-заявку по `accountId` и `stopOrderId` из ответа на выставление или из списка стоп-заявок. Возвращает время отмены в `time`.

```ts
const { time } = await sdk.stopOrders.cancelStopOrder({ accountId, stopOrderId });
```
