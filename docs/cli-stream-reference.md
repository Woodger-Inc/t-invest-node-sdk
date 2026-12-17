# Запустить потоковую команду CLI

Используйте этот справочник, когда нужно получать события T-Invest через `stream run`. Пользователь выбирает поток и подписки в JSON-конфигурации, а CLI открывает соединение, записывает события в `stdout` и ошибки в `stderr`. В итоге поток завершается по заданному условию, сигналу или ошибке провайдера с определённым кодом процесса.

## Запустить поток

Команда `stream run` открывает долгоживущий поток, печатает события и завершает работу по лимиту, таймауту, сигналу или ошибке провайдера:

```bash
t-invest-node-sdk stream run --config=PATH [runtime options]
```

Метод и начальные запросы выбираются в [файле конфигурации](./cli-stream-configuration.md). Поддерживаемые методы перечислены в таблице ниже.

## Выбрать поток

| Значение `stream` в конфигурации | Метод SDK | Метод gRPC | Тип потока |
| --- | --- | --- | --- |
| `marketdata.marketDataStream` | `sdk.marketdataStream.marketDataStream` | `MarketDataStreamService/MarketDataStream` | двусторонний, статические начальные запросы |
| `marketdata.marketDataServerSideStream` | `sdk.marketdataStream.marketDataServerSideStream` | `MarketDataStreamService/MarketDataServerSideStream` | серверный |
| `operations.portfolioStream` | `sdk.operationsStream.portfolioStream` | `OperationsStreamService/PortfolioStream` | серверный |
| `operations.positionsStream` | `sdk.operationsStream.positionsStream` | `OperationsStreamService/PositionsStream` | серверный |
| `orders.tradesStream` | `sdk.ordersStream.tradesStream` | `OrdersStreamService/TradesStream` | серверный |

## Выполнить команду

За один запуск `stream run` открывает одну сессию с настройками из конфигурации и переопределениями CLI. Лимиты `maxEvents`, `durationMs` и `idleTimeoutMs` приводят к штатному завершению; ошибка провайдера, возникшая до таймаута, не маскируется.

## Записать события и ошибки

Базовый формат вывода потока — `jsonl`. Каждое событие печатается отдельной строкой JSON:

```json
{"stream":"marketdata.marketDataServerSideStream","sequence":1,"receivedAt":"2026-06-29T12:00:00.000Z","type":"candle","payload":{"instrumentUid":"..."}}
```

Обязательные поля структуры события:

- `stream` - имя потока из конфигурации;
- `sequence` - порядковый номер события в текущем процессе;
- `receivedAt` - время получения события CLI-процессом в ISO-формате;
- `type` - нормализованный тип события;
- `payload` - данные события.

CLI пишет в `stdout` только события. Ошибки чтения конфигурации, транспорта, провайдера и вывода направляются в `stderr`. Статусы подписок, включая отклонённые подписки, выводятся как события в `stdout`; при `runtime.includeSubscriptionEvents: false` эти события не выводятся.

## Распознать тип события

События `marketdata.*`:

- `subscribeCandlesResponse`;
- `subscribeOrderBookResponse`;
- `subscribeTradesResponse`;
- `subscribeInfoResponse`;
- `subscribeLastPriceResponse`;
- `candle`;
- `trade`;
- `orderbook`;
- `tradingStatus`;
- `lastPrice`;
- `ping`.

События `operations.portfolioStream`:

- `subscriptions`;
- `portfolio`;
- `ping`.

События `operations.positionsStream`:

- `subscriptions`;
- `position`;
- `ping`.

События `orders.tradesStream`:

- `subscription`;
- `orderTrades`;
- `ping`.

По умолчанию `ping` события не печатаются в `stdout`, если `runtime.includePings` не равен `true`.

## Настроить запуск и вывод

Поле `runtime` задаёт настройки запуска: формат вывода и условия завершения. CLI-флаги могут переопределить эти настройки; подписки задаются только в файле:

```bash
t-invest-node-sdk stream run \
  --config=marketdata.json \
  --max-events=100 \
  --duration-ms=60000 \
  --include-pings
```

Настройки запуска:

- `--config=PATH` — обязательный путь к JSON-файлу конфигурации;
- `--max-events=N` — завершиться после N выведенных событий;
- `--duration-ms=N` — завершиться через N миллисекунд;
- `--idle-timeout-ms=N` — завершиться, если события отсутствуют N миллисекунд;
- `--include-pings` — печатать события `ping` в `stdout`;
- `--raw` — печатать сгенерированный ответ без общей структуры нормализованного события;
- `--format=jsonl` — формат вывода; поддерживается только `jsonl`.

Логические флаги настроек `runtime` поддерживают синтаксис `--flag` / `--no-flag`. Используйте `--no-include-pings` или `--no-raw`, чтобы переопределить значение `true` из конфигурации; формы `--flag=true` и `--flag=false` не поддерживаются.

Числовые значения в `runtime` должны быть положительными безопасными целыми числами JavaScript.

## Проверить код завершения

- `0` - поток завершился по лимиту, таймауту или нормальному закрытию;
- `2` - содержимое конфигурации не прошло синтаксическую или семантическую проверку;
- `1` - ошибка чтения файла конфигурации, провайдера или выполнения;
- `130` - процесс остановлен через `SIGINT`;
- `143` - процесс остановлен через `SIGTERM`.

При штатном завершении, таймауте или ошибке чтения или записи команда отправляет сигнал отмены потоку. Затем `icore` закрывает SDK. При `SIGINT` и `SIGTERM` действуют стандартные правила Node.js, поэтому процесс может завершиться до отмены потока и закрытия SDK.

## Учесть обратное давление

`stream run` отдаёт результат последовательностью фрагментов и не собирает бесконечный поток в одну строку. При записи в `stdout` и `stderr` CLI учитывает обратное давление: если буфер потока заполнен, он ждёт событие `drain` или ошибку записи.

## Учесть ограничения текущей команды

- вывод событий потока в таблицы или CSV;
- автоматическое переподключение;
- сохранение позиции чтения в постоянном хранилище;
- интерактивная смена подписок после старта;
- источники запросов двустороннего потока из stdin, файлов или таймеров;
- агрегация событий в отчёт приложения;
- запись в файл вместо stdout.

## Перейти к настройке команды

- [Настроить потоковую команду CLI](./cli-stream-configuration.md) — выбрать поток и подписки в JSON.
- [Выполнить команду CLI](./cli-reference.md) — передать общие аргументы и проверить код завершения.
