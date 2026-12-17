# Выполнить команду CLI

Используйте этот справочник, когда нужно вызвать встроенную команду без написания кода. Пользователь передаёт путь команды и её аргументы, а CLI выбирает обработчик, выполняет его и записывает результат. В итоге `stdout` содержит штатный вывод, `stderr` — диагностику, а код процесса сообщает об успехе или ошибке.

## Выбрать команду и получить справку

Сначала укажите полный путь команды, затем её опции. Путь может состоять из нескольких слов, например `account list` или `sandbox account list`. Запись `account list --format=json` верна. Если поставить `--format=json` перед `account` или между `account` и `list`, CLI завершится с кодом `2`.

Публичные домены:

- `account`;
- `instrument`;
- `market`;
- `order`;
- `stop-order`;
- `operation`;
- `sandbox`;
- `stream`;
- `mcp`
- `dev`.

Запросите общую справку, список команд домена или описание конкретной команды.

```sh
npm exec -- t-invest-node-sdk --help
npm exec -- t-invest-node-sdk market --help
npm exec -- t-invest-node-sdk market order-book --help
```

Для справки используйте `--help` или `-h`, для версии — `--version` или `-v`. За один вызов можно передать только один из этих флагов и только один раз. Для справки и версии не нужны токен, адрес сервера и обязательные опции команды. CLI отклоняет неизвестные опции и при запросе справки.

Опция со значением забирает следующее слово, даже если оно похоже на флаг. Например, в вызове `account list --format --help` CLI примет `--help` за формат. Чтобы открыть справку, выполните `account list --help`.

Без аргументов CLI выводит общую справку. Команды `help`, `help market order-book` и `version` также доступны. Технические и прежние имена команд работают как псевдонимы и открывают справку по основному имени.

## Передать подключение и аргументы

Для команд, которым нужен SDK, передавайте параметры подключения через `--token` / `T_INVEST_TOKEN` и `--endpoint` / `T_INVEST_ENDPOINT`.

Передавайте логические опции как флаги (`--raw` и, если опция поддерживает отрицательное переопределение, `--no-raw`), без форм `--raw=true` и `--raw=false`. Положительные целочисленные опции должны помещаться в безопасный диапазон JavaScript. Для дат используйте RFC 3339 с явным `Z` или числовым смещением часового пояса.

Команды `order show` и `sandbox order show` принимают необязательную дату выставления заявки, например `--order-date=2026-10-20T08:16:50Z`.

## Подключить MCP-клиент

В настройках клиента укажите команду `t-invest-node-sdk` и аргументы `["mcp", "serve"]`. Передайте процессу `T_INVEST_TOKEN` и `T_INVEST_ENDPOINT`. Например, для рабочего контура укажите `invest-public-api.tbank.ru:443`.

Команда запускает локальный сервер MCP через `stdio`. В `stdout` идут сообщения протокола, диагностика записывается в `stderr`.

| Инструмент | Аргументы | Результат |
| --- | --- | --- |
| `list_accounts` | Без аргументов | Доступные счета |
| `get_last_prices` | `instrumentIds` — непустой массив UID, FIGI или идентификаторов вида `SBER_TQBR` | Последние цены сделок |
| `get_portfolio` | `accountId` — идентификатор счёта из `list_accounts` | Позиции и стоимость портфеля |

Сервер возвращает данные SDK в `structuredContent` и тот же JSON в текстовом блоке результата.

## Проверить код завершения

- `0` — команда завершилась успешно;
- `2` — ошибка вызова: неизвестная команда, неверные аргументы, отсутствие обязательного значения из CLI или окружения либо неверная конфигурация команды;
- `1` — ошибка выполнения, провайдера, файловой системы, вывода или внутреннего определения команды.

Завершение потока по сигналам процесса описано в [справочнике потокового CLI](./cli-stream-reference.md#проверить-код-завершения).

## Выбрать команду или совместимый путь

- `account list` -> `sdk.users.getAccounts` (`account get-accounts`, `users get-accounts`);
- `account info` -> `sdk.users.getInfo` (`account get-info`, `users get-info`);
- `account margin` -> `sdk.users.getMarginAttributes` (`account get-margin-attributes`, `users get-margin-attributes`);
- `account tariff` -> `sdk.users.getUserTariff` (`account get-user-tariff`, `users get-user-tariff`);
- `market candles` -> `sdk.marketData.getCandles` (`market get-candles`, `marketdata get-candles`);
- `market close-prices` -> `sdk.marketData.getClosePrices` (`market get-close-prices`, `marketdata get-close-prices`);
- `market last-prices` -> `sdk.marketData.getLastPrices` (`market get-last-prices`, `marketdata get-last-prices`);
- `market trades` -> `sdk.marketData.getLastTrades` (`market get-last-trades`, `marketdata get-last-trades`);
- `market order-book` -> `sdk.marketData.getOrderBook` (`market get-order-book`, `marketdata get-order-book`);
- `market status` -> `sdk.marketData.getTradingStatus` (`market get-trading-status`, `marketdata get-trading-status`);
- `market statuses` -> `sdk.marketData.getTradingStatuses` (`market get-trading-statuses`, `marketdata get-trading-statuses`);
- `instrument search` -> `sdk.instruments.findInstrument` (`instrument find-instrument`, `instruments find-instrument`);
- `instrument show` -> `sdk.instruments.getInstrumentBy` (`instrument get-instrument-by`, `instruments get-instrument-by`);
- `instrument dividends` -> `sdk.instruments.getDividends` (`instrument get-dividends`, `instruments get-dividends`);
- `instrument schedules` -> `sdk.instruments.tradingSchedules` (`instrument trading-schedules`, `instruments trading-schedules`);
- `instrument favorite list` -> `sdk.instruments.getFavorites` (`instrument get-favorites`, `instruments get-favorites`);
- `instrument favorite edit` -> `sdk.instruments.editFavorites` (`instrument edit-favorites`, `instruments edit-favorites`);
- `instrument share list` -> `sdk.instruments.shares` (`instrument shares`, `instruments shares`);
- `instrument share show` -> `sdk.instruments.shareBy` (`instrument share-by`, `instruments share-by`);
- `instrument bond list` -> `sdk.instruments.bonds` (`instrument bonds`, `instruments bonds`);
- `instrument bond show` -> `sdk.instruments.bondBy` (`instrument bond-by`, `instruments bond-by`);
- `instrument bond coupons` -> `sdk.instruments.getBondCoupons` (`instrument get-bond-coupons`, `instruments get-bond-coupons`);
- `instrument bond accrued` -> `sdk.instruments.getAccruedInterests` (`instrument get-accrued-interests`, `instruments get-accrued-interests`);
- `instrument etf list` -> `sdk.instruments.etfs` (`instrument etfs`, `instruments etfs`);
- `instrument etf show` -> `sdk.instruments.etfBy` (`instrument etf-by`, `instruments etf-by`);
- `instrument currency list` -> `sdk.instruments.currencies` (`instrument currencies`, `instruments currencies`);
- `instrument currency show` -> `sdk.instruments.currencyBy` (`instrument currency-by`, `instruments currency-by`);
- `instrument future list` -> `sdk.instruments.futures` (`instrument futures`, `instruments futures`);
- `instrument future show` -> `sdk.instruments.futureBy` (`instrument future-by`, `instruments future-by`);
- `instrument future margin` -> `sdk.instruments.getFuturesMargin` (`instrument get-futures-margin`, `instruments get-futures-margin`);
- `instrument option list` -> `sdk.instruments.optionsBy` (`instrument options-by`, `instruments options-by`);
- `instrument option show` -> `sdk.instruments.optionBy` (`instrument option-by`, `instruments option-by`);
- `instrument asset list` -> `sdk.instruments.getAssets` (`instrument get-assets`, `instruments get-assets`);
- `instrument asset show` -> `sdk.instruments.getAssetBy` (`instrument get-asset-by`, `instruments get-asset-by`);
- `instrument brand list` -> `sdk.instruments.getBrands` (`instrument get-brands`, `instruments get-brands`);
- `instrument brand show` -> `sdk.instruments.getBrandBy` (`instrument get-brand-by`, `instruments get-brand-by`);
- `instrument country list` -> `sdk.instruments.getCountries` (`instrument get-countries`, `instruments get-countries`);
- `order list` -> `sdk.orders.getOrders` (`order get-orders`, `orders get-orders`);
- `order show` -> `sdk.orders.getOrderState` (`order get-order-state`, `orders get-order-state`);
- `order place` -> `sdk.orders.postOrder` (`order post-order`, `orders post-order`);
- `order cancel` -> `sdk.orders.cancelOrder` (`order cancel-order`, `orders cancel-order`);
- `order replace` -> `sdk.orders.replaceOrder` (`order replace-order`, `orders replace-order`);
- `operation list` -> `sdk.operations.getOperations` (`operation get-operations`, `operations get-operations`);
- `operation page` -> `sdk.operations.getOperationsByCursor` (`operation get-operations-by-cursor`, `operations get-operations-by-cursor`);
- `operation broker-report` -> `sdk.operations.getBrokerReport` (`operation get-broker-report`, `operations get-broker-report`);
- `operation foreign-dividends-report` -> `sdk.operations.getDividendsForeignIssuer` (`operation get-dividends-foreign-issuer`, `operations get-dividends-foreign-issuer`);
- `operation portfolio` -> `sdk.operations.getPortfolio` (`operation get-portfolio`, `operations get-portfolio`);
- `operation positions` -> `sdk.operations.getPositions` (`operation get-positions`, `operations get-positions`);
- `operation withdraw-limits` -> `sdk.operations.getWithdrawLimits` (`operation get-withdraw-limits`, `operations get-withdraw-limits`);
- `stop-order list` -> `sdk.stopOrders.getStopOrders` (`stop-order get-stop-orders`, `stoporders get-stop-orders`);
- `stop-order place` -> `sdk.stopOrders.postStopOrder` (`stop-order post-stop-order`, `stoporders post-stop-order`);
- `stop-order cancel` -> `sdk.stopOrders.cancelStopOrder` (`stop-order cancel-stop-order`, `stoporders cancel-stop-order`);
- `sandbox account list` -> `sdk.sandbox.getSandboxAccounts` (`sandbox get-sandbox-accounts`);
- `sandbox account open` -> `sdk.sandbox.openSandboxAccount` (`sandbox open-sandbox-account`);
- `sandbox account close` -> `sdk.sandbox.closeSandboxAccount` (`sandbox close-sandbox-account`);
- `sandbox order list` -> `sdk.sandbox.getSandboxOrders` (`sandbox get-sandbox-orders`);
- `sandbox order show` -> `sdk.sandbox.getSandboxOrderState` (`sandbox get-sandbox-order-state`);
- `sandbox order place` -> `sdk.sandbox.postSandboxOrder` (`sandbox post-sandbox-order`);
- `sandbox order replace` -> `sdk.sandbox.replaceSandboxOrder` (`sandbox replace-sandbox-order`);
- `sandbox order cancel` -> `sdk.sandbox.cancelSandboxOrder` (`sandbox cancel-sandbox-order`);
- `sandbox position list` -> `sdk.sandbox.getSandboxPositions` (`sandbox get-sandbox-positions`);
- `sandbox operation list` -> `sdk.sandbox.getSandboxOperations` (`sandbox get-sandbox-operations`);
- `sandbox operation page` -> `sdk.sandbox.getSandboxOperationsByCursor` (`sandbox get-sandbox-operations-by-cursor`);
- `sandbox portfolio` -> `sdk.sandbox.getSandboxPortfolio` (`sandbox get-sandbox-portfolio`);
- `sandbox withdraw-limits` -> `sdk.sandbox.getSandboxWithdrawLimits` (`sandbox get-sandbox-withdraw-limits`);
- `sandbox pay-in` -> `sdk.sandbox.sandboxPayIn` (`sandbox sandbox-pay-in`);
- `stream run` -> поток выбирается в JSON-конфигурации;
- `dev compile-proto` -> генерация TypeScript-контрактов (`compile-proto`).
- `help` -> встроенная справка по CLI, домену или команде;
- `version` -> версия модуля.

## Подтвердить команду с побочным эффектом

Команды, которые изменяют заявки, избранное или счета в песочнице, по умолчанию требуют `--confirm`. За это отвечает `defaultConfig.requireSideEffectConfirmation`.

CLI не генерирует ключи идемпотентности автоматически: `order place` принимает `--order-id`, а `order replace` — `--idempotency-key`.

`sandbox pay-in` принимает `--currency=rub|usd`. CLI отклоняет неизвестные значения валюты, а для неподдерживаемого провайдером `--currency=usd` команда возвращает ошибку.

## Запустить потоковую команду

Для потокового API есть отдельная команда `stream run --config=PATH`. Долгоживущие подписки, завершение процесса и формат событий описаны в [справочнике потокового CLI](./cli-stream-reference.md) и [справочнике его конфигурации](./cli-stream-configuration.md).

Публичный CLI не добавляет команды для устаревших сгенерированных методов:

- `sdk.instruments.options` - устарел в сгенерированном контракте; вместо него используется `instrument option list` / `sdk.instruments.optionsBy`.

Совместимость `--figi` и полей риска описана в руководстве [Устаревшие поля провайдера](https://woodger.org/ru/t-invest-node-sdk/examples/deprecated-fields#сохранить-совместимость-cli).

## Перейти к связанной задаче

- [Установить модуль и выполнить первый запрос](../readme.md) — начать работу с SDK.
- [Найти код команд CLI](./architecture.md#собрать-точки-входа-в-bootstrap) — понять, где разбираются аргументы, выполняются запросы и формируются отчёты.
- [Выбрать документацию по задаче](./index.md) — перейти к настройкам SDK и материалам для разработки.
