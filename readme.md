# Node.js SDK for T-Invest API

[![npm version](https://img.shields.io/npm/v/@woodger/t-invest-node-sdk.svg?logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![Node.js version](https://img.shields.io/node/v/@woodger/t-invest-node-sdk.svg?logo=nodedotjs&logoColor=white&color=339933)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![TypeScript types](https://img.shields.io/npm/types/@woodger/t-invest-node-sdk.svg?logo=typescript&logoColor=white&color=3178C6)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![License](https://img.shields.io/npm/l/@woodger/t-invest-node-sdk.svg?color=007EC6)](LICENSE)

Модуль на [TypeScript](https://www.typescriptlang.org/) для T-Invest API. SDK предоставляет типизированный доступ ко всем gRPC-методам из закреплённых proto-контрактов и включает CLI. В сборке реализованы [107 gRPC-методов в 11 сервисах](docs/sdk-reference.md#сервисы-и-методы) — 100 одиночных и 7 потоковых.

[Установка](#установить-модуль) · [Первый запрос](#попробовать) · [Справочник API](docs/sdk-reference.md) · [Сайт проекта](https://woodger.org/t-invest-node-sdk) · [Примеры](https://woodger.org/ru/t-invest-node-sdk/examples)

Официальные ресурсы T-Invest:

- [Документация T-Invest API](https://developer.tbank.ru/invest/intro/intro/) — начало работы, получение токена и адреса подключения;
- [Лимиты API](https://developer.tbank.ru/invest/intro/intro/limits) — квоты unary-запросов и ограничения потоков;
- [Proto-контракты](https://github.com/Invest-SDK/invest-contracts) — исходные контракты gRPC API.

## Установить модуль

Добавьте SDK в зависимости проекта.

```sh
npm install @woodger/t-invest-node-sdk
```

## Попробовать

Замените `YOUR_TOKEN` своим токеном доступа.

```ts
import { TInvestNodeSDK } from '@woodger/t-invest-node-sdk';

const sdk = new TInvestNodeSDK({
  token: 'YOUR_TOKEN',
  endpoint: 'invest-public-api.tbank.ru:443'
});

try {
  const { accounts } = await sdk.users.getAccounts({});
  console.log(accounts);
}
finally {
  sdk.close();
}
```

## Публичный API

| Вызов | Назначение |
| --- | --- |
| [`new TInvestNodeSDK(options)`](docs/api/client.md) | Создаёт общий gRPC-канал для сервисов. |
| [`sdk.users.getAccounts(request, options?)`](docs/api/services/users.md#getaccounts) | Возвращает список счетов. |
| [`sdk.marketData.getCandles(request, options?)`](docs/api/services/market-data.md#getcandles) | Возвращает свечи инструмента за период. |
| [`sdk.close()`](docs/api/client.md#close) | Закрывает канал и прекращает ожидание локальной квоты. |

[Все сервисы и методы](docs/sdk-reference.md#сервисы-и-методы) · [Параметры вызова](docs/api/call-options.md) · [Ошибки](docs/api/errors.md) · [Квоты](docs/api/unary-limits.md) · [CLI и MCP](docs/cli-reference.md)

## Примеры на сайте проекта

- [Список счетов](https://woodger.org/ru/t-invest-node-sdk/examples/getting-started) · [Портфель, свечи и сигналы](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls)
- [Подписка и отмена](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation) · [Восстановление потока свечей](https://woodger.org/ru/t-invest-node-sdk/examples/market-data-recovery)
- [Обработка ошибок](https://woodger.org/ru/t-invest-node-sdk/examples/errors-and-lifecycle) · [Ограничение частоты запросов](https://woodger.org/ru/t-invest-node-sdk/examples/unary-limits)
- [Тестовый gRPC-сервер](https://woodger.org/ru/t-invest-node-sdk/examples/testing-with-service-definitions)

[Все примеры](https://woodger.org/ru/t-invest-node-sdk/examples) · [Техническая документация](docs/index.md)

Если хотите внести вклад в проект, ознакомьтесь с [политиками разработки](https://woodger.org/ru/development).

## Лицензия

Проект является независимой реализацией и не имеет никакого отношения к T-Invest, T-Банку или их аффилированным лицам. Названия продуктов и компаний используются только для обозначения совместимости с публичным API.

Собственный код SDK распространяется по [MIT](LICENSE).

Для сторонних компонентов смотри полный текст [Apache License 2.0](LICENSE-APACHE-2.0).
