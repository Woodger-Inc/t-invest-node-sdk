# Node.js SDK for T-Invest API

[![npm version](https://img.shields.io/npm/v/@woodger/t-invest-node-sdk.svg?logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![Node.js version](https://img.shields.io/node/v/@woodger/t-invest-node-sdk.svg?logo=nodedotjs&logoColor=white&color=339933)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![TypeScript types](https://img.shields.io/npm/types/@woodger/t-invest-node-sdk.svg?logo=typescript&logoColor=white&color=3178C6)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![License](https://img.shields.io/npm/l/@woodger/t-invest-node-sdk.svg?color=007EC6)](LICENSE)

Модуль на [TypeScript](https://www.typescriptlang.org/) для T-Invest API. SDK предоставляет типизированный доступ ко всем gRPC-методам из закреплённых proto-контрактов и включает CLI. В сборке реализованы [107 gRPC-методов в 11 сервисах](docs/sdk-reference.md#сервисы-и-методы) — 100 одиночных и 7 потоковых.

Официальные ресурсы T-Invest:

- [Документация T-Invest API](https://developer.tbank.ru/invest/intro/intro/) — начало работы, получение токена и адреса подключения;
- [Лимиты API](https://developer.tbank.ru/invest/intro/intro/limits) — квоты unary-запросов и ограничения потоков;
- [Proto-контракты](https://github.com/Invest-SDK/invest-contracts) — исходные контракты gRPC API.

## Установить модуль

Чтобы использовать `sdk` в своём проекте, выполните:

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

## Выбрать следующий сценарий

- [Получить список счетов и закрыть SDK](https://woodger.org/ru/t-invest-node-sdk/examples/getting-started) — выбрать счёт для следующего запроса.
- [Выполнить связанные одиночные gRPC-запросы](https://woodger.org/ru/t-invest-node-sdk/examples/unary-calls) — получить портфель, свечи или активные сигналы.
- [Читать и завершать поток](https://woodger.org/ru/t-invest-node-sdk/examples/streams-and-cancellation) — подписаться на события и отменить чтение через `AbortSignal`.
- [Восстановить поток закрытых свечей](https://woodger.org/ru/t-invest-node-sdk/examples/market-data-recovery) — повторно подключиться и догрузить историю после разрыва.
- [Обработать ошибки и закрыть SDK](https://woodger.org/ru/t-invest-node-sdk/examples/errors-and-lifecycle) — различить причины ошибки и принять решение о повторе.
- [Ограничить частоту одиночных gRPC-запросов](https://woodger.org/ru/t-invest-node-sdk/examples/unary-limits) — подключить готовый ограничитель или изменить квоты экземпляра.
- [Проверить приложение с тестовым gRPC-сервером](https://woodger.org/ru/t-invest-node-sdk/examples/testing-with-service-definitions) — выполнить интеграционный тест без брокера.
- [Выполнить команду CLI](docs/cli-reference.md) — передать аргументы, получить вывод и код завершения.

Другие примеры работы с SDK см. [Примеры на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples). Настройки TLS и квот, а также материалы для разработки [документация API](docs/index.md).

Если хотите внести вклад в проект, ознакомьтесь с [политиками разработки](https://woodger.org/ru/development).

## Лицензия

Проект является независимой реализацией и не имеет никакого отношения к T-Invest, T-Банку или их аффилированным лицам. Названия продуктов и компаний используются только для обозначения совместимости с публичным API.

Собственный код SDK распространяется по [MIT](LICENSE).

Для сторонних компонентов смотри полный текст [Apache License 2.0](LICENSE-APACHE-2.0).