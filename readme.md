# Node.js SDK for T-Invest API

[![npm version](https://img.shields.io/npm/v/@woodger/t-invest-node-sdk.svg?logo=npm&logoColor=white&color=CB3837)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![Node.js version](https://img.shields.io/node/v/@woodger/t-invest-node-sdk.svg?logo=nodedotjs&logoColor=white&color=339933)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![TypeScript types](https://img.shields.io/npm/types/@woodger/t-invest-node-sdk.svg?logo=typescript&logoColor=white&color=3178C6)](https://www.npmjs.com/package/@woodger/t-invest-node-sdk)
[![CI on develop](https://img.shields.io/github/actions/workflow/status/Woodger-Inc/t-invest-node-sdk/ci.yml.svg?branch=develop&label=CI&logo=githubactions&logoColor=white)](https://github.com/Woodger-Inc/t-invest-node-sdk/actions/workflows/ci.yml?query=branch%3Adevelop)

Модуль на [TypeScript](https://www.typescriptlang.org/) для T-Invest API. SDK предоставляет типизированный доступ ко всем gRPC-методам из закреплённых proto-контрактов и включает CLI. В сборке реализованы [107 gRPC-методов в 11 сервисах](docs/sdk-reference.md#сервисы-и-методы) — 100 одиночных и 7 потоковых.

[Установка](#установить-модуль) · [Первый запрос](#попробовать) · [Справочник API](docs/sdk-reference.md)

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

## Документация

- В [технической документации](docs/index.md) вы найдёте [описание архитектуры SDK](docs/architecture.md), [сигнатуры методов с примерами вызовов](docs/sdk-reference.md) и [справочник CLI и MCP](docs/cli-reference.md).
- [Примеры на сайте проекта](https://woodger.org/ru/t-invest-node-sdk/examples) показывают, как получить портфель, подписаться на события и восстановить поток после разрыва. В [справочнике](https://woodger.org/ru/t-invest-node-sdk/reference) собраны параметры подключения и лимиты API.
- Изменения по версиям описаны в [CHANGELOG](CHANGELOG.md), а идеи для будущих выпусков — в [планах развития](docs/roadmap.md). Если хотите внести вклад в проект, ознакомьтесь с [политиками разработки](https://woodger.org/ru/development).

## Лицензия

Проект является независимой реализацией и не имеет никакого отношения к T-Invest, T-Банку или их аффилированным лицам. Названия продуктов и компаний используются только для обозначения совместимости с публичным API.

Собственный код SDK распространяется по [MIT](LICENSE).

Для сторонних компонентов смотри полный текст [Apache License 2.0](LICENSE-APACHE-2.0).
