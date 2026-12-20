# Техническая документация

> Type: Navigation. Справочники для текущей версии `@woodger/t-invest-node-sdk` и материалы для разработчиков модуля.

[Установка и первый запрос](../readme.md#установить-модуль) · [Сценарии на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples) · [История изменений](../CHANGELOG.md)

## Публичный API

- [Справочник SDK](./sdk-reference.md) — классы, функции, типы и [11 сервисов](./sdk-reference.md#сервисы-и-методы).
- [Подключение и закрытие SDK](./api/client.md) · [Параметры вызова](./api/call-options.md) · [Ошибки](./api/errors.md).
- [Сообщения и типы](./api/messages.md) · [Описания сервисов для тестов](./api/service-definitions.md).
- [Локальные квоты](./api/unary-limits.md) · [Лимиты T-Invest API](https://woodger.org/ru/t-invest-node-sdk/reference/limits).
- [TLS](./tls-policy.md) · [Встроенный корневой сертификат](./bundled-ca.md).

## CLI и MCP

- [Аргументы, команды и псевдонимы](./cli-reference.md) · [MCP через stdio](./cli-reference.md#подключить-mcp-клиент).
- [Потоковый CLI](./cli-stream-reference.md) — события, [запись и воспроизведение](./cli-stream-reference.md#запись-и-воспроизведение), завершение процесса.
- [Формат JSON для потоков](./cli-stream-configuration.md) — подписки, запросы и параметры `runtime`.

## Разработка модуля

- [Архитектура SDK](./architecture.md) — слои, зависимости и точки входа.
- [Источник proto-контрактов](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/contracts/upstream.json) · [Генерация TypeScript и выпуск версии](https://github.com/Woodger-Inc/t-invest-node-sdk/blob/main/docs/development.md).
- [Политики разработки](https://woodger.org/ru/development) · [Планы развития](./roadmap.md).
