# `sdk.signals` · `SignalService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Стратегии и сигналы. Свойство `signals` соответствует сервису `SignalService` в proto.

**Методы** · [`getStrategies`](#getstrategies) · [`getSignals`](#getsignals)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). Идентификатор стратегии берётся из ответа `getStrategies`.

```ts
import { SignalState } from '@woodger/t-invest-node-sdk';

const strategyId = 'STRATEGY_ID';
```

## `getStrategies`

```ts
getStrategies(
  request: DeepPartial<GetStrategiesRequest>,
  options?: TInvestCallOptions
): Promise<GetStrategiesResponse>;
```

Возвращает массив `strategies`. Передайте `{}` для списка стратегий или укажите `strategyId`, чтобы выбрать одну.

```ts
const { strategies } = await sdk.signals.getStrategies({});
```

## `getSignals`

```ts
getSignals(
  request: DeepPartial<GetSignalsRequest>,
  options?: TInvestCallOptions
): Promise<GetSignalsResponse>;
```

Возвращает страницу сигналов и сведения о пагинации в `paging`. Можно выбрать стратегию, инструмент, направление и период. Поле `active` принимает значение перечисления `SignalState`.

```ts
const { signals, paging } = await sdk.signals.getSignals({
  strategyId,
  active: SignalState.SIGNAL_STATE_ACTIVE,
  paging: { limit: 20, pageNumber: 0 }
});
```

[Отбор активных сигналов по стратегии и периоду](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls#получить-активные-сигналы).
