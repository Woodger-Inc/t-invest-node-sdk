# `sdk.operations` · `OperationsService`

[Справочник SDK](../../sdk-reference.md#сервисы-и-методы) · [Параметры вызова](../call-options.md) · [Ошибки](../errors.md)

Состояние брокерского счёта, история операций и отчёты. Изменения в реальном времени доступны через [`sdk.operationsStream`](./operations-stream.md).

**Состояние счёта** · [`getPortfolio`](#getportfolio) · [`getPositions`](#getpositions) · [`getWithdrawLimits`](#getwithdrawlimits)

**История** · [`getOperations`](#getoperations) · [`getOperationsByCursor`](#getoperationsbycursor)

**Отчёты** · [`getBrokerReport`](#getbrokerreport) · [`getDividendsForeignIssuer`](#getdividendsforeignissuer)

В примерах `sdk` — открытый экземпляр [`TInvestNodeSDK`](../client.md). В `accountId` передайте [идентификатор счёта](./users.md#getaccounts). Для примеров с периодом используются две даты.

```ts
import { PortfolioRequest_CurrencyRequest } from '@woodger/t-invest-node-sdk';

const accountId = 'ACCOUNT_ID';
const to = new Date();
const from = new Date(to.getTime() - 60 * 60 * 1000);
```

## `getPortfolio`

```ts
getPortfolio(
  request: DeepPartial<PortfolioRequest>,
  options?: TInvestCallOptions
): Promise<PortfolioResponse>;
```

Возвращает оценку портфеля и его позиции по `accountId`. Поле `currency` задаёт валюту оценки. Суммарная стоимость доступна в `totalAmountPortfolio`.

```ts
const portfolio = await sdk.operations.getPortfolio({
  accountId,
  currency: PortfolioRequest_CurrencyRequest.RUB
});
```

[Выбор счёта и получение портфеля](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls#получить-портфель-доступного-счёта).

## `getPositions`

```ts
getPositions(
  request: DeepPartial<PositionsRequest>,
  options?: TInvestCallOptions
): Promise<PositionsResponse>;
```

Возвращает остатки по счёту `accountId`. Денежные средства находятся в `money`, заблокированные суммы — в `blocked`. Для бумаг, фьючерсов и опционов предусмотрены отдельные массивы.

```ts
const { securities, futures, options } = await sdk.operations.getPositions({ accountId });
```

## `getWithdrawLimits`

```ts
getWithdrawLimits(
  request: DeepPartial<WithdrawLimitsRequest>,
  options?: TInvestCallOptions
): Promise<WithdrawLimitsResponse>;
```

Возвращает доступные для вывода средства по `accountId` с разбивкой по валютам. В `blockedGuarantee` приходят средства, заблокированные под обеспечение.

```ts
const { money, blocked, blockedGuarantee } = await sdk.operations.getWithdrawLimits({ accountId });
```

## `getOperations`

```ts
getOperations(
  request: DeepPartial<OperationsRequest>,
  options?: TInvestCallOptions
): Promise<OperationsResponse>;
```

Возвращает массив `operations` по счёту за указанный период. Кроме дат можно задать статус `state` и фильтр `figi`.

```ts
const { operations } = await sdk.operations.getOperations({ accountId, from, to });
```

В комментарии к proto Т-Банк пометил `GetOperations` как устаревший. Для новых запросов используйте [`getOperationsByCursor`](#getoperationsbycursor).

## `getOperationsByCursor`

```ts
getOperationsByCursor(
  request: DeepPartial<GetOperationsByCursorRequest>,
  options?: TInvestCallOptions
): Promise<GetOperationsByCursorResponse>;
```

Возвращает одну страницу истории счёта. Операции находятся в `items`. Если `hasNext` равен `true`, передайте `nextCursor` как `cursor` следующего запроса.

| Поле запроса | Тип | Назначение |
| --- | --- | --- |
| `accountId` | `string` | Обязательный идентификатор счёта. |
| `from`, `to` | `Date` | Начало и конец периода в UTC. |
| `instrumentId` | `string` | Фильтр по инструменту. |
| `cursor` | `string` | Начальная позиция страницы. В первом запросе можно опустить. |
| `limit` | `number` | Размер страницы. По умолчанию 100, максимум 1000. |
| `operationTypes`, `state` | `OperationType[]`, `OperationState` | Фильтры по типам и статусу операций. |
| `withoutCommissions`, `withoutTrades`, `withoutOvernights` | `boolean` | Исключают комиссии, сделки или операции овернайт соответственно. |

```ts
const page = await sdk.operations.getOperationsByCursor({
  accountId, from, to, limit: 50
});
```

SDK запрашивает только одну страницу за вызов. [Чтение всей истории по курсору](https://woodger.org/ru/t-invest-node-sdk/examples/operations-pagination).

## `getBrokerReport`

```ts
getBrokerReport(
  request: DeepPartial<BrokerReportRequest>,
  options?: TInvestCallOptions
): Promise<BrokerReportResponse>;
```

Запускает формирование брокерского отчёта или запрашивает его страницу. Для формирования нужны `accountId`, `from` и `to`. Сервер возвращает идентификатор задачи.

```ts
const { generateBrokerReportResponse } = await sdk.operations.getBrokerReport({
  generateBrokerReportRequest: { accountId, from, to }
});
const taskId = generateBrokerReportResponse?.taskId;
```

Для чтения готового отчёта передайте `getBrokerReportRequest: { taskId, page }` вместо `generateBrokerReportRequest`. Страница придёт в `getBrokerReportResponse`.

## `getDividendsForeignIssuer`

```ts
getDividendsForeignIssuer(
  request: DeepPartial<GetDividendsForeignIssuerRequest>,
  options?: TInvestCallOptions
): Promise<GetDividendsForeignIssuerResponse>;
```

Формирует отчёт «Справка о доходах за пределами РФ». Передайте в `generateDivForeignIssuerReport` идентификатор счёта и период.

```ts
const result = await sdk.operations.getDividendsForeignIssuer({
  generateDivForeignIssuerReport: { accountId, from, to }
});
const taskId = result.generateDivForeignIssuerReportResponse?.taskId;
```

Для чтения страницы укажите только `getDivForeignIssuerReport: { taskId, page }`. Данные отчёта находятся в `divForeignIssuerReport`.
