# Сгенерировать контракты и выпустить SDK

Используйте это руководство, когда нужно обновить локальные proto-контракты или подготовить выпуск модуля. Разработчик запускает закреплённый генератор, проверяет полученный TypeScript и создаёт тег из проверенного коммита. В итоге сгенерированные файлы, manifest, версия и содержимое npm-архива относятся к одному выпуску.

Для разработки нужен Node.js 24.8.0 или новее. Установите зависимости командой `npm ci` и запускайте команды из корня репозитория. Для использования опубликованного SDK и обычных команд CLI достаточно Node.js 20.19.0.

## Зависимости

Проект поддерживает только `npm`. `package-lock.json` хранится в Git для воспроизводимых установок при разработке и в CI. Файл исключён из архива модуля через `.npmignore`, чтобы зависимости приложения разрешались по правилам самого приложения.

Зависимость SDK должна решать широкую задачу, иметь понятный API и поддержку, давать долгосрочную архитектурную пользу. Используйте стандартную библиотеку, если она покрывает задачу без архитектурных потерь. Подключать пакет ради одного короткого вызова, удобного синтаксиса или дублирования уже используемого инструмента запрещено. [Общая политика зависимостей](https://woodger.org/ru/development/dependencies-policy)

## Сгенерировать TypeScript из proto-контрактов

Чтобы сгенерировать TypeScript-код из proto-файлов проекта, выполните:

```sh
npm run cli -- dev compile-proto
```

Генератор читает манифест и обходит каталоги контрактов с помощью `pwd-fs`. CLI загружает генератор только при вызове `dev compile-proto`. Команда запускает закреплённые `protoc` и `ts-proto` из локального `node_modules`.

Опции генерации заданы в [`compile-proto.ts`](../src/bootstrap/proto/compile-proto.ts). Параметр `useJsonTimestamp=raw` сохраняет объектный JSON публичного `Timestamp` с полями `seconds` и `nanos`. Поля дат в DTO остаются экземплярами `Date` и сериализуются в JSON как строки ISO.

Источник текущего снимка контрактов — репозиторий [`Invest-SDK/invest-contracts`](https://github.com/Invest-SDK/invest-contracts). [Manifest репозитория](https://github.com/woodger/t-invest-node-sdk/blob/main/contracts/upstream.json) хранит точный коммит и, при наличии, тег выпуска. Файлы T-Invest лежат в плоской структуре `contracts/*.proto`, а сгенерированный TypeScript — в `src/generated/*.ts`. Генератор читает только локальные файлы и не скачивает контракты из внешнего репозитория.

Контракты и производный сгенерированный код распространяются по [Apache License 2.0](../LICENSE-APACHE-2.0). Происхождение компонентов и необходимые уведомления приведены в [`NOTICE`](../NOTICE).

Вспомогательные `google/protobuf/descriptor.proto` и `google/protobuf/timestamp.proto` взяты из официального выпуска protobuf `v32.1`; тот же manifest хранит их источник. `package.json` закрепляет версию компилятора, сейчас это `protoc 37.0`.

CLI использует собранные файлы из `dist`, поэтому перед первым запуском после изменений в bootstrap TypeScript-коде нужно выполнить:

```sh
npm run build
```

### Обновить proto-контракты

При обновлении контрактов нужно:

1. получить `*.proto` из `source.path` на точном `source.commit` или `source.release`;
2. заменить T-Invest файлы в `local.rawContractsPath`;
3. обновить коммит или выпуск источника в `contracts/upstream.json`;
4. при изменении вспомогательных контрактов получить их из точного выпуска и обновить соответствующую запись `supportingSources`;
5. выполнить `local.generationCommand`, затем `npm run build`, `npm run lint` и `npm test`.

Если изменились сервисы или сигнатуры RPC, сверьте [список сервисов](./sdk-reference.md#сервисы-и-методы) и соответствующие страницы `docs/api/services/` с [интерфейсами SDK](../src/application/dto/t-invest-services.ts). Для каждого метода укажите сигнатуру, смысл параметров и результата, короткий пример и ссылку на связанный сценарий, если он опубликован на сайте.

## Подготовить и опубликовать релиз

`publishConfig.access` делает модуль с областью видимости общедоступным. Сценарий `prepack` запускает `tsc` перед `npm pack` и `npm publish`. Перед слиянием релизного коммита проверьте версию, changelog и проект:

```sh
VERSION="$(node -p "require('./package.json').version")"

npm run build
npm run lint
npm test
npm pack --dry-run
git status --short
```

После merge в `main` создайте annotated tag на актуальном `origin/main`:

```sh
VERSION="$(node -p "require('./package.json').version")"

git fetch origin
git tag -a "$VERSION" "origin/main" -m "$VERSION"
git push origin "$VERSION"
```

Из того же коммита `origin/main` опубликуйте модуль в npm:

```sh
npm publish
```

Git tag совпадает со значением `version` из `package.json`, а GitHub Release может использовать то же значение с префиксом `v`. Возьмите release notes из одноимённого раздела `CHANGELOG.md`. Для annotated tag настройте `git user.name` и `git user.email`.
