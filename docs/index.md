# Выбрать документацию по задаче

> Type: Navigation. Выберите раздел по задаче: работа с SDK, CLI или разработка проекта.


## Начать работу с SDK

- [README](../readme.md) — установить модуль и выполнить первый запрос.
- [Публичный контракт SDK](./sdk-reference.md) — найти метод, типы запроса и ответа, параметры вызова и коды ошибок.
- [Первый запрос](https://woodger.org/ru/t-invest-node-sdk/examples/getting-started) — проверить подключение и получить список счетов.
- [Потоки и отмена](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation) — подписаться на события и завершить чтение через `AbortSignal`.
- [Тестовый gRPC-сервер](https://woodger.org/ru/t-invest-node-sdk/examples/testing-with-service-definitions) — проверить приложение без подключения к брокеру.
- [Все примеры на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples).
- [CHANGELOG](../CHANGELOG.md) — история версий и миграция.

## Выполнить команду CLI

- [Справочник CLI](./cli-reference.md) — передать аргументы и узнать код завершения.
- [Потоковый CLI](./cli-stream-reference.md) — запустить `stream run`, прочитать события и завершить процесс.
- [Конфигурация потокового CLI](./cli-stream-configuration.md) — выбрать поток, подписки и настройки запуска в JSON.


## Настроить подключение и квоты

- [Лимиты API](https://woodger.org/ru/t-invest-node-sdk/reference/limits) — учесть квоты T-Invest при отправке запросов.
- [TLS-доверие](./tls-policy.md) — передать собственные корневые сертификаты.
- [Встроенный CA](./bundled-ca.md) — проверить происхождение и обновить встроенный сертификат.


## Разрабатывать SDK

- [Архитектура SDK](./architecture.md) — понять карту слоёв и ответственность компонентов.
- [Разработка и выпуск версии](https://github.com/woodger/t-invest-node-sdk/blob/main/docs/development.md) — обновление proto и генерация TypeScript.
- [Источник контрактов](../contracts/upstream.json) — закреплённые версия и коммит T-Invest API.
- [Единый стандарт woodger](https://woodger.org/development) — общие политики разработки.
- [Roadmap](./roadmap.md) — варианты будущих изменений.
