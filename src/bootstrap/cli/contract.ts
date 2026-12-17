/**
 * Связывает пути и обработчики в одном реестре icore. Каждый обработчик API
 * объявляет только нужные ему методы SDK. Подключением управляет приложение.
 */

import {
  createCommand,
  type CommandDefinition,
  type CommandInput,
  type CommandPath,
  type CommandSpec,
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

/** Служебные команды не требуют подключения и не используют контекст SDK. */
export function defineUtilityCommand<
  const Schema extends OptionsSchema,
  const Path extends CommandPath,
  Result extends TerminalCommandOutput
>(definition: CommandDefinition<Schema, unknown, Result, Path, undefined>) {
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

/** Уточняет тип SDK по объявлению команды, сохраняя типы запроса и результата. */
export function sdkCommand<Sdk>() {
  /** icore вызывает prepare до открытия SDK и передаёт его результат в handle. */
  function define<
    const Schema extends OptionsSchema,
    const Path extends CommandPath,
    Payload,
    Result extends TerminalCommandOutput
  >(
    spec: CommandSpec<Schema, Payload, Path>,
    behavior: {
      handle(input: CommandInput<NoInfer<Schema>, Sdk, NoInfer<Payload>>): Result | Promise<Result>;
    }
  ) {
    return command.define(
      { ...spec, ...sdkRoute(spec.path) },
      {
        handle(input: CommandInput<Schema, Sdk | undefined, Payload>) {
          return behavior.handle({ ...input, context: requireSdk(input.context) });
        }
      }
    );
  }

  return { define };
}
