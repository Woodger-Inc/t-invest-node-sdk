/**
 * Связывает пути и обработчики в одном реестре icore. Каждая команда объявляет
 * только нужные ей методы SDK. Подключением управляет приложение.
 * Псевдонимы и метку подключения назначаем здесь, поэтому типы объявлений
 * исключают поля aliases и metadata.
 */

import {
  createCommand,
  type CommandDefinition,
  type CommandInput,
  type CommandPath,
  type CommandSpec,
  type InferOptions,
  type OptionsSchema,
  type TerminalCommandOutput
} from 'icore';
import { commandPathAliases } from './domains';

export const command = createCommand();

/** Передаёт в icore прежние имена вместе с основным путём команды. */
function aliasesFor(path: CommandPath) {
  const [, ...aliases] = commandPathAliases(path);

  return aliases;
}

/** Служебные команды не требуют подключения и получают псевдонимы из каталога. */
export function defineUtilityCommand<
  const Schema extends OptionsSchema,
  const Path extends CommandPath,
  Result extends TerminalCommandOutput
>(definition: CommandDefinition<Schema, unknown, Result, Path, never, never>) {
  return command.define({ ...definition, aliases: aliasesFor(definition.path) });
}

/** Помечает команды и сервисы, для которых приложение должно открыть SDK. */
export function sdkRoute<const Path extends CommandPath>(path: Path) {
  return { path, aliases: aliasesFor(path), metadata: 'sdk' as const };
}

/** При прямом вызове через реестр подключение должен передать вызывающий код. */
export function requireSdk<Sdk>(sdk: Sdk | undefined): Sdk {
  if (sdk === undefined) {
    throw new Error('SDK context is required');
  }

  return sdk;
}

/** Передаёт обработчику SDK, результат prepare и проверенные опции команды. */
export function defineSdkCommand<
  const Schema extends OptionsSchema,
  const Path extends CommandPath,
  Sdk,
  Payload,
  Result extends TerminalCommandOutput
>(
  spec: CommandSpec<Schema, Payload, Path, never, never>,
  execute: (sdk: Sdk, payload: Payload, options: Readonly<InferOptions<Schema>>) =>
    Result | Promise<Result>
) {
  return command.define(
    { ...spec, ...sdkRoute(spec.path) },
    {
      handle({ context, payload, options }: CommandInput<Schema, Sdk | undefined, Payload>) {
        return execute(requireSdk(context), payload, options);
      }
    }
  );
}
