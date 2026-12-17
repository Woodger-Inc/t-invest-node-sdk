# `*ServiceDefinition` и `*ServiceImplementation`

[Справочник SDK](../sdk-reference.md) · [Сервисы и методы](../sdk-reference.md#сервисы-и-методы)

Для каждого интерфейса из [таблицы сервисов](../sdk-reference.md#сервисы-и-методы) пакет экспортирует объект `*ServiceDefinition` и тип `*ServiceImplementation`. Например, `UsersServiceDefinition` описывает RPC, а `UsersServiceImplementation` задаёт сигнатуры обработчиков для сервера `nice-grpc`. Сгенерированные клиенты `*ServiceClient` в публичные экспорты не входят.

## Описание RPC

У `UsersServiceDefinition` поле `fullName` содержит полное имя сервиса. В `methods.getAccounts` доступны имя RPC `name`, типы сообщений `requestType` и `responseType`, признаки потока `requestStream` и `responseStream`. Для определения пути RPC используйте `fullName` и `name`. Экспорт `protobufPackage` относится к `google.protobuf`.

```ts
import { UsersServiceDefinition } from '@woodger/t-invest-node-sdk';

const method = UsersServiceDefinition.methods.getAccounts;
const path = '/' + UsersServiceDefinition.fullName + '/' + method.name;
```

Для этого метода `path` равен `/tinkoff.public.invest.api.contract.v1.UsersService/GetAccounts`. Такой путь используется в [правилах квот](./unary-limits.md) и диагностике [`SdkError`](./errors.md).

## Реализация сервиса

Суффикс `Implementation` обозначает тип обработчиков. Например, у `SignalService` два метода. В тесте можно вернуть пустые списки и зарегистрировать реализацию через `server.add`.

```ts
import { createServer } from 'nice-grpc';
import {
  SignalServiceDefinition,
  type SignalServiceImplementation
} from '@woodger/t-invest-node-sdk';

const signals: SignalServiceImplementation = {
  async getStrategies() {
    return { strategies: [] };
  },
  async getSignals() {
    return { signals: [] };
  }
};

const server = createServer();
server.add(SignalServiceDefinition, signals);
```

[Тестовый gRPC-сервер](https://woodger.org/ru/t-invest-node-sdk/examples/testing-with-service-definitions) показывает, как проверить приложение с этими экспортами без подключения к брокеру.
