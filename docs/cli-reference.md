# CLI и MCP

Исполняемый файл пакета — `t-invest-node-sdk`. [Первый запрос из терминала](https://woodger.org/ru/t-invest-node-sdk/cli#получить-список-счетов-через-cli) · [Команды и псевдонимы](#выбрать-команду-или-совместимый-путь) · [MCP](#подключить-mcp-клиент) · [Потоки](./cli-stream-reference.md).

## Аргументы

`t-invest-node-sdk <путь команды> [опции]` принимает опции только после полного пути. Например, `account list --format=json`. Опция со значением забирает следующее слово, даже если оно похоже на флаг. В `account list --format --help` строка `--help` становится значением формата.

| Аргумент | Правило |
| --- | --- |
| `--help`, `-h`, `--version`, `-v` | Только один флаг и только один раз. Справка и версия доступны без подключения. CLI проверяет имена опций даже при запросе справки. |
| `--token`, `--endpoint` | Для вызовов SDK также читаются из `T_INVEST_TOKEN` и `T_INVEST_ENDPOINT`. |
| Логические флаги | `--raw` и, если предусмотрено, `--no-raw`. Формы `--raw=true` и `--raw=false` не поддерживаются. |
| Положительные целые | Значение должно помещаться в диапазон безопасных целых JavaScript. |
| Дата и время | RFC 3339 с `Z` или смещением. `order show` и `sandbox order show` принимают `--order-date=2026-10-20T08:16:50Z`. |

Без аргументов CLI выводит общую справку. Вызов `t-invest-node-sdk help market order-book` показывает параметры конкретной команды. При обращении по псевдониму CLI показывает основное имя команды.

## Подключить MCP-клиент

`t-invest-node-sdk mcp serve` запускает локальный сервер MCP через `stdio`. Токен и адрес передаются в окружении процесса. В `stdout` идут сообщения протокола, в `stderr` — диагностика. [Настройка клиента](https://woodger.org/ru/t-invest-node-sdk/cli#подключить-mcp-клиент).

| Инструмент | Аргументы | Результат |
| --- | --- | --- |
| `list_accounts` | Без аргументов | Доступные счета |
| `get_last_prices` | `instrumentIds` — непустой массив UID, FIGI или идентификаторов вида `SBER_TQBR` | Последние цены сделок |
| `get_portfolio` | `accountId` — идентификатор счёта из `list_accounts` | Позиции и стоимость портфеля |

Сервер возвращает данные SDK в `structuredContent` и тот же JSON в текстовом блоке результата.

## Проверить код завершения

CLI пишет результат в `stdout`, диагностику — в `stderr`.

| Код | Значение |
| --- | --- |
| `0` | Успешное выполнение. |
| `1` | Ошибка провайдера, файловой системы, вывода, выполнения или определения команды. |
| `2` | Неизвестная команда, неверные аргументы, пропущенное обязательное значение или неверная конфигурация. |

Для потоковых команд действуют дополнительные [правила завершения](./cli-stream-reference.md#проверить-код-завершения).

## Подтверждение операций

Команды, изменяющие заявки, избранное или тестовые счета, по умолчанию требуют `--confirm`. Это поведение задаёт [`defaultConfig.requireSideEffectConfirmation`](./api/unary-limits.md#defaultconfig).

CLI не создаёт ключи идемпотентности. `order place` принимает `--order-id`, `order replace` — `--idempotency-key`. Для `sandbox pay-in` CLI распознаёт `--currency=rub` и `--currency=usd`. Если провайдер не поддерживает выбранную валюту, команда завершится с ошибкой.

## Выбрать команду или совместимый путь

В таблице приведены основные имена, соответствующие методы SDK и совместимые пути. Псевдоним принимает опции основной команды. Подробные описания команд есть в [каталоге CLI](https://woodger.org/ru/t-invest-node-sdk/cli#выбрать-команду-или-совместимый-путь).

| Команда | Метод SDK | Псевдонимы |
| --- | --- | --- |
| `account list` | [`sdk.users.getAccounts`](./api/services/users.md#getaccounts) | `account get-accounts`, `users get-accounts` |
| `account info` | [`sdk.users.getInfo`](./api/services/users.md#getinfo) | `account get-info`, `users get-info` |
| `account margin` | [`sdk.users.getMarginAttributes`](./api/services/users.md#getmarginattributes) | `account get-margin-attributes`, `users get-margin-attributes` |
| `account tariff` | [`sdk.users.getUserTariff`](./api/services/users.md#getusertariff) | `account get-user-tariff`, `users get-user-tariff` |
| `market candles` | [`sdk.marketData.getCandles`](./api/services/market-data.md#getcandles) | `market get-candles`, `marketdata get-candles` |
| `market close-prices` | [`sdk.marketData.getClosePrices`](./api/services/market-data.md#getcloseprices) | `market get-close-prices`, `marketdata get-close-prices` |
| `market last-prices` | [`sdk.marketData.getLastPrices`](./api/services/market-data.md#getlastprices) | `market get-last-prices`, `marketdata get-last-prices` |
| `market trades` | [`sdk.marketData.getLastTrades`](./api/services/market-data.md#getlasttrades) | `market get-last-trades`, `marketdata get-last-trades` |
| `market order-book` | [`sdk.marketData.getOrderBook`](./api/services/market-data.md#getorderbook) | `market get-order-book`, `marketdata get-order-book` |
| `market status` | [`sdk.marketData.getTradingStatus`](./api/services/market-data.md#gettradingstatus) | `market get-trading-status`, `marketdata get-trading-status` |
| `market statuses` | [`sdk.marketData.getTradingStatuses`](./api/services/market-data.md#gettradingstatuses) | `market get-trading-statuses`, `marketdata get-trading-statuses` |
| `instrument search` | [`sdk.instruments.findInstrument`](./api/services/instruments.md#findinstrument) | `instrument find-instrument`, `instruments find-instrument` |
| `instrument show` | [`sdk.instruments.getInstrumentBy`](./api/services/instruments.md#getinstrumentby) | `instrument get-instrument-by`, `instruments get-instrument-by` |
| `instrument dividends` | [`sdk.instruments.getDividends`](./api/services/instruments.md#getdividends) | `instrument get-dividends`, `instruments get-dividends` |
| `instrument schedules` | [`sdk.instruments.tradingSchedules`](./api/services/instruments.md#tradingschedules) | `instrument trading-schedules`, `instruments trading-schedules` |
| `instrument favorite list` | [`sdk.instruments.getFavorites`](./api/services/instruments.md#getfavorites) | `instrument get-favorites`, `instruments get-favorites` |
| `instrument favorite edit` | [`sdk.instruments.editFavorites`](./api/services/instruments.md#editfavorites) | `instrument edit-favorites`, `instruments edit-favorites` |
| `instrument share list` | [`sdk.instruments.shares`](./api/services/instruments.md#shares) | `instrument shares`, `instruments shares` |
| `instrument share show` | [`sdk.instruments.shareBy`](./api/services/instruments.md#shareby) | `instrument share-by`, `instruments share-by` |
| `instrument bond list` | [`sdk.instruments.bonds`](./api/services/instruments.md#bonds) | `instrument bonds`, `instruments bonds` |
| `instrument bond show` | [`sdk.instruments.bondBy`](./api/services/instruments.md#bondby) | `instrument bond-by`, `instruments bond-by` |
| `instrument bond coupons` | [`sdk.instruments.getBondCoupons`](./api/services/instruments.md#getbondcoupons) | `instrument get-bond-coupons`, `instruments get-bond-coupons` |
| `instrument bond accrued` | [`sdk.instruments.getAccruedInterests`](./api/services/instruments.md#getaccruedinterests) | `instrument get-accrued-interests`, `instruments get-accrued-interests` |
| `instrument etf list` | [`sdk.instruments.etfs`](./api/services/instruments.md#etfs) | `instrument etfs`, `instruments etfs` |
| `instrument etf show` | [`sdk.instruments.etfBy`](./api/services/instruments.md#etfby) | `instrument etf-by`, `instruments etf-by` |
| `instrument currency list` | [`sdk.instruments.currencies`](./api/services/instruments.md#currencies) | `instrument currencies`, `instruments currencies` |
| `instrument currency show` | [`sdk.instruments.currencyBy`](./api/services/instruments.md#currencyby) | `instrument currency-by`, `instruments currency-by` |
| `instrument future list` | [`sdk.instruments.futures`](./api/services/instruments.md#futures) | `instrument futures`, `instruments futures` |
| `instrument future show` | [`sdk.instruments.futureBy`](./api/services/instruments.md#futureby) | `instrument future-by`, `instruments future-by` |
| `instrument future margin` | [`sdk.instruments.getFuturesMargin`](./api/services/instruments.md#getfuturesmargin) | `instrument get-futures-margin`, `instruments get-futures-margin` |
| `instrument option list` | [`sdk.instruments.optionsBy`](./api/services/instruments.md#optionsby) | `instrument options-by`, `instruments options-by` |
| `instrument option show` | [`sdk.instruments.optionBy`](./api/services/instruments.md#optionby) | `instrument option-by`, `instruments option-by` |
| `instrument asset list` | [`sdk.instruments.getAssets`](./api/services/instruments.md#getassets) | `instrument get-assets`, `instruments get-assets` |
| `instrument asset show` | [`sdk.instruments.getAssetBy`](./api/services/instruments.md#getassetby) | `instrument get-asset-by`, `instruments get-asset-by` |
| `instrument brand list` | [`sdk.instruments.getBrands`](./api/services/instruments.md#getbrands) | `instrument get-brands`, `instruments get-brands` |
| `instrument brand show` | [`sdk.instruments.getBrandBy`](./api/services/instruments.md#getbrandby) | `instrument get-brand-by`, `instruments get-brand-by` |
| `instrument country list` | [`sdk.instruments.getCountries`](./api/services/instruments.md#getcountries) | `instrument get-countries`, `instruments get-countries` |
| `order list` | [`sdk.orders.getOrders`](./api/services/orders.md#getorders) | `order get-orders`, `orders get-orders` |
| `order show` | [`sdk.orders.getOrderState`](./api/services/orders.md#getorderstate) | `order get-order-state`, `orders get-order-state` |
| `order place` | [`sdk.orders.postOrder`](./api/services/orders.md#postorder) | `order post-order`, `orders post-order` |
| `order cancel` | [`sdk.orders.cancelOrder`](./api/services/orders.md#cancelorder) | `order cancel-order`, `orders cancel-order` |
| `order replace` | [`sdk.orders.replaceOrder`](./api/services/orders.md#replaceorder) | `order replace-order`, `orders replace-order` |
| `operation list` | [`sdk.operations.getOperations`](./api/services/operations.md#getoperations) | `operation get-operations`, `operations get-operations` |
| `operation page` | [`sdk.operations.getOperationsByCursor`](./api/services/operations.md#getoperationsbycursor) | `operation get-operations-by-cursor`, `operations get-operations-by-cursor` |
| `operation broker-report` | [`sdk.operations.getBrokerReport`](./api/services/operations.md#getbrokerreport) | `operation get-broker-report`, `operations get-broker-report` |
| `operation foreign-dividends-report` | [`sdk.operations.getDividendsForeignIssuer`](./api/services/operations.md#getdividendsforeignissuer) | `operation get-dividends-foreign-issuer`, `operations get-dividends-foreign-issuer` |
| `operation portfolio` | [`sdk.operations.getPortfolio`](./api/services/operations.md#getportfolio) | `operation get-portfolio`, `operations get-portfolio` |
| `operation positions` | [`sdk.operations.getPositions`](./api/services/operations.md#getpositions) | `operation get-positions`, `operations get-positions` |
| `operation withdraw-limits` | [`sdk.operations.getWithdrawLimits`](./api/services/operations.md#getwithdrawlimits) | `operation get-withdraw-limits`, `operations get-withdraw-limits` |
| `stop-order list` | [`sdk.stopOrders.getStopOrders`](./api/services/stop-orders.md#getstoporders) | `stop-order get-stop-orders`, `stoporders get-stop-orders` |
| `stop-order place` | [`sdk.stopOrders.postStopOrder`](./api/services/stop-orders.md#poststoporder) | `stop-order post-stop-order`, `stoporders post-stop-order` |
| `stop-order cancel` | [`sdk.stopOrders.cancelStopOrder`](./api/services/stop-orders.md#cancelstoporder) | `stop-order cancel-stop-order`, `stoporders cancel-stop-order` |
| `sandbox account list` | [`sdk.sandbox.getSandboxAccounts`](./api/services/sandbox.md#getsandboxaccounts) | `sandbox get-sandbox-accounts` |
| `sandbox account open` | [`sdk.sandbox.openSandboxAccount`](./api/services/sandbox.md#opensandboxaccount) | `sandbox open-sandbox-account` |
| `sandbox account close` | [`sdk.sandbox.closeSandboxAccount`](./api/services/sandbox.md#closesandboxaccount) | `sandbox close-sandbox-account` |
| `sandbox order list` | [`sdk.sandbox.getSandboxOrders`](./api/services/sandbox.md#getsandboxorders) | `sandbox get-sandbox-orders` |
| `sandbox order show` | [`sdk.sandbox.getSandboxOrderState`](./api/services/sandbox.md#getsandboxorderstate) | `sandbox get-sandbox-order-state` |
| `sandbox order place` | [`sdk.sandbox.postSandboxOrder`](./api/services/sandbox.md#postsandboxorder) | `sandbox post-sandbox-order` |
| `sandbox order replace` | [`sdk.sandbox.replaceSandboxOrder`](./api/services/sandbox.md#replacesandboxorder) | `sandbox replace-sandbox-order` |
| `sandbox order cancel` | [`sdk.sandbox.cancelSandboxOrder`](./api/services/sandbox.md#cancelsandboxorder) | `sandbox cancel-sandbox-order` |
| `sandbox position list` | [`sdk.sandbox.getSandboxPositions`](./api/services/sandbox.md#getsandboxpositions) | `sandbox get-sandbox-positions` |
| `sandbox operation list` | [`sdk.sandbox.getSandboxOperations`](./api/services/sandbox.md#getsandboxoperations) | `sandbox get-sandbox-operations` |
| `sandbox operation page` | [`sdk.sandbox.getSandboxOperationsByCursor`](./api/services/sandbox.md#getsandboxoperationsbycursor) | `sandbox get-sandbox-operations-by-cursor` |
| `sandbox portfolio` | [`sdk.sandbox.getSandboxPortfolio`](./api/services/sandbox.md#getsandboxportfolio) | `sandbox get-sandbox-portfolio` |
| `sandbox withdraw-limits` | [`sdk.sandbox.getSandboxWithdrawLimits`](./api/services/sandbox.md#getsandboxwithdrawlimits) | `sandbox get-sandbox-withdraw-limits` |
| `sandbox pay-in` | [`sdk.sandbox.sandboxPayIn`](./api/services/sandbox.md#sandboxpayin) | `sandbox sandbox-pay-in` |

Команда `instrument option list` вызывает `optionsBy`. Устаревший `sdk.instruments.options` в CLI не используется. [Совместимость полей `--figi` и показателей риска](https://woodger.org/ru/t-invest-node-sdk/examples/deprecated-fields#сохранить-совместимость-cli).

Остальные команды выполняют отдельные функции.

| Команда | Назначение |
| --- | --- |
| [`stream run`](./cli-stream-reference.md) | Выбор потока через [JSON-конфигурацию](./cli-stream-configuration.md). |
| [`stream record`](./cli-stream-reference.md#запись-и-воспроизведение) | Запись событий в файл JSONL. |
| [`stream replay`](./cli-stream-reference.md#запись-и-воспроизведение) | Чтение событий из файла без подключения к API. |
| [`mcp serve`](#подключить-mcp-клиент) | Сервер MCP. |
| `dev compile-proto` | Генерация TypeScript из proto в репозитории SDK. Нужны Node.js 24.8.0 или новее и зависимости разработки. Псевдоним `compile-proto`. |
| `help`, `version` | Справка и версия модуля. |

[Архитектура CLI](./architecture.md#собрать-точки-входа-в-bootstrap) · [Техническая документация](./index.md)
