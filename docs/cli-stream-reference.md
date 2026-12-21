# Потоковые команды CLI

`t-invest-node-sdk stream run --config=PATH [опции]` открывает одну сессию и выводит события в формате JSON Lines. [Запись и воспроизведение](#запись-и-воспроизведение) · [Запуск и чтение событий](https://woodger.org/ru/t-invest-node-sdk/cli/stream) · [Формат файла конфигурации](./cli-stream-configuration.md) · [Справочник CLI](./cli-reference.md).

## Поддерживаемые потоки

| Значение `stream` в конфигурации | Метод SDK | Метод gRPC | Тип потока |
| --- | --- | --- | --- |
| `marketdata.marketDataStream` | [`sdk.marketdataStream.marketDataStream`](./api/services/market-data-stream.md#marketdatastream) | `MarketDataStreamService/MarketDataStream` | двусторонний, статические начальные запросы |
| `marketdata.marketDataServerSideStream` | [`sdk.marketdataStream.marketDataServerSideStream`](./api/services/market-data-stream.md#marketdataserversidestream) | `MarketDataStreamService/MarketDataServerSideStream` | серверный |
| `operations.portfolioStream` | [`sdk.operationsStream.portfolioStream`](./api/services/operations-stream.md#portfoliostream) | `OperationsStreamService/PortfolioStream` | серверный |
| `operations.positionsStream` | [`sdk.operationsStream.positionsStream`](./api/services/operations-stream.md#positionsstream) | `OperationsStreamService/PositionsStream` | серверный |
| `orders.tradesStream` | [`sdk.ordersStream.tradesStream`](./api/services/orders-stream.md#tradesstream) | `OrdersStreamService/TradesStream` | серверный |

В этой версии CLI поддерживает пять из семи потоковых RPC. [`operationsStream`](./api/services/operations-stream.md#operationsstream) и [`orderStateStream`](./api/services/orders-stream.md#orderstatestream) доступны в программном API.

## Формат события

Каждая строка `stdout` содержит один объект JSON. Поля обычного события приведены в таблице. В режиме `raw` CLI выводит непосредственно полученный ответ SDK.

| Поле | Значение |
| --- | --- |
| `stream` | Имя потока из конфигурации. |
| `sequence` | Порядковый номер события в текущем процессе. |
| `receivedAt` | Время получения события в формате ISO. |
| `type` | Имя поля ответа, определившего тип события. |
| `payload` | Содержимое поля. Для неизвестного типа `unknown` передаётся ответ целиком. |

| Поток | Значения `type` |
| --- | --- |
| `marketdata.*` | `candle`, `trade`, `orderbook`, `tradingStatus`, `lastPrice`, `subscribeCandlesResponse`, `subscribeOrderBookResponse`, `subscribeTradesResponse`, `subscribeInfoResponse`, `subscribeLastPriceResponse` |
| `operations.portfolioStream` | `subscriptions`, `portfolio` |
| `operations.positionsStream` | `subscriptions`, `position` |
| `orders.tradesStream` | `subscription`, `orderTrades` |

Для всех потоков возможен `ping`. Фильтры `includePings` и `includeSubscriptionEvents` применяются и в режиме `raw`. Отклонение подписки приходит как событие подписки в `stdout`. Ошибки чтения файла, транспорта, провайдера и вывода идут в `stderr`.

## Запуск и вывод

Параметры командной строки переопределяют [поля `runtime`](./cli-stream-configuration.md#runtime). Подписки и счета задаются только в JSON. При заполненном буфере вывода CLI ждёт события `drain` или ошибки записи.

За один запуск команда не переподключается и не восстанавливает позицию чтения. Состав подписок после запуска фиксирован. Для изменения подписки во время чтения используйте [двунаправленный поток SDK](./api/services/market-data-stream.md#marketdatastream).

## Запись и воспроизведение

Команда `stream record` принимает [конфигурацию](./cli-stream-configuration.md) и опции `stream run`. Укажите отдельный файл для результата в `--file`. События идут в файл в том же формате, в котором `stream run` выводит их в `stdout`. Для записи исходных ответов SDK добавьте `--raw`.

```sh
t-invest-node-sdk stream record --config=stream.json --file=data/events.jsonl --max-events=1000
t-invest-node-sdk stream replay --file=data/events.jsonl --max-events=10
```

По умолчанию команда создаёт каталоги и новый файл. Если файл существует, запись завершается с ошибкой. При прерывании новый файл может содержать неполную последнюю строку.

С `--overwrite` команда пишет во временный файл и заменяет целевой только после штатного завершения, включая достижение лимита или таймаута. Если поток не ограничен, замены можно ждать до закрытия соединения.

`stream replay` выводит строки в `stdout` в исходном порядке без задержек. Токен, конфигурация и соединение с API не нужны. По умолчанию читается весь файл. При некорректном JSON команда указывает номер строки в `stderr` и завершается с кодом `1`. Ранее выведенные события остаются в `stdout`.

Файлы можно читать и записывать [программно](./api/stream-recording.md).

## Проверить код завершения

| Код | Причина |
| --- | --- |
| `0` | Нормальное закрытие, предел числа событий или таймаут. |
| `1` | Ошибка чтения файла, провайдера или выполнения. |
| `2` | Ошибка синтаксиса или содержимого конфигурации, неверные аргументы. |
| `130` | Завершение через `SIGINT`. |
| `143` | Завершение через `SIGTERM`. |

Ошибка провайдера, которая произошла до таймаута, сохраняется. При штатном завершении, таймауте или ошибке чтения либо записи команда отменяет поток. Затем `icore` закрывает SDK. При `SIGINT` и `SIGTERM` действуют стандартные правила Node.js. Процесс может завершиться раньше, чем команда успеет отменить поток и закрыть SDK.
