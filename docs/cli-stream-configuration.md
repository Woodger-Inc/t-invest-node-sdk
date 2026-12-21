# JSON-конфигурация `stream run` и `stream record`

Путь к файлу обязателен в `--config=PATH`. CLI проверяет JSON до создания `TInvestNodeSDK`. Неизвестные поля, включая `rawRequests`, приводят к ошибке конфигурации. [Примеры файлов](https://woodger.org/ru/t-invest-node-sdk/cli/stream-configuration) · [События и коды завершения](./cli-stream-reference.md).

## Поля верхнего уровня

Поле `stream` выбирает один из [пяти потоков CLI](./cli-stream-reference.md#поддерживаемые-потоки). В зависимости от его значения укажите ровно одно поле с параметрами подписки. Дополнительно можно передать [`runtime`](#runtime).

| `stream` | Обязательное поле | Содержимое |
| --- | --- | --- |
| `marketdata.marketDataServerSideStream` | `subscriptions` | Объект с непустым набором подписок. |
| `marketdata.marketDataStream` | `requests` | Непустой массив начальных запросов. |
| `operations.portfolioStream`, `operations.positionsStream`, `orders.tradesStream` | `accounts` | Непустой массив строк с идентификаторами счетов. |

[Конфигурация потоков счёта](https://woodger.org/ru/t-invest-node-sdk/cli/stream-configuration#подписаться-на-события-счёта).

## `subscriptions` и `requests`

Серверный поток принимает один объект `subscriptions` с массивами инструментов. Для двунаправленного потока каждый элемент `requests` задаёт `type` и массив `instruments`, кроме запроса `getMySubscriptions`. CLI отправляет заданную последовательность один раз. Новые запросы через `stdin` во время чтения не принимаются.

| Ключ в `subscriptions` | `type` в `requests` | Поля одного инструмента |
| --- | --- | --- |
| `candles` | `subscribeCandles` | `instrumentId`, `interval`, необязательное `waitingClose` |
| `orderBooks` | `subscribeOrderBook` | `instrumentId`, `depth` |
| `trades` | `subscribeTrades` | `instrumentId` |
| `info` | `subscribeInfo` | `instrumentId` |
| `lastPrices` | `subscribeLastPrice` | `instrumentId` |
| — | `getMySubscriptions` | Запрос без `instruments` |

- Для `interval` допустимы `1min` и `5min`. Имена перечислений protobuf в конфигурации не принимаются.
- `waitingClose` по умолчанию равен `false`. В одном массиве свечных подписок значение должно совпадать у всех инструментов, в том числе если поле опущено.
- `depth` — целое от 1 до 2 147 483 647 включительно.
- CLI передаёт `SUBSCRIPTION_ACTION_SUBSCRIBE` и отклоняет поле `action`. Для каждого инструмента нужен `instrumentId`.

[Серверные подписки](https://woodger.org/ru/t-invest-node-sdk/cli/stream-configuration#подписаться-на-рыночные-данные) · [Двунаправленный поток](https://woodger.org/ru/t-invest-node-sdk/cli/stream-configuration#выбрать-поток-market-data).

## `runtime`

Явно переданный флаг CLI имеет приоритет над значением из файла. Для логических опций поддерживаются формы `--flag` и `--no-flag`. Числовые ограничения должны быть положительными безопасными целыми JavaScript.

| Поле JSON | Опция CLI | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `format` | `--format` | `jsonl` | Единственный формат вывода потока. |
| `maxEvents` | `--max-events` | Без ограничения | Число выведенных событий до завершения. |
| `durationMs` | `--duration-ms` | Без ограничения | Длительность сессии в миллисекундах. |
| `idleTimeoutMs` | `--idle-timeout-ms` | Без ограничения | Время без событий в миллисекундах. |
| `includePings` | `--include-pings` | `false` | Вывод событий `ping`. |
| `includeSubscriptionEvents` | — | `true` | Вывод статусов подписок. |
| `raw` | `--raw` | `false` | Вывод ответа без [общих полей события](./cli-stream-reference.md#формат-события). |

[Примеры переопределения параметров](https://woodger.org/ru/t-invest-node-sdk/cli/stream-configuration#переопределить-настройки-через-cli).
