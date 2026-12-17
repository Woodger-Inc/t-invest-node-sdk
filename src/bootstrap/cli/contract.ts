/**
 * Модуль CLI command facade закрепляет единую форму объявления
 * bootstrap-команд.
 *
 * Здесь допустимы:
 * - создание pre-bound фасада command mechanics из icore;
 * - закрепление общих context, result и metadata типов bootstrap-команд;
 * - экспорт фасада для command modules;
 *
 * Здесь не должно быть command-specific path, option schema или handler logic.
 */

import {
  createCommand,
  type CommandDefinition,
  type CommandPath,
  type OptionsSchema,
  type TerminalCommandOutput
} from 'icore';
import { commandPathAliases } from './domains';

const builder = createCommand.withTypes<{
  context: undefined;
  result: TerminalCommandOutput;
  metadata: undefined;
}>();

export const command: Pick<typeof builder, 'registry' | 'run'> & {
  define: typeof defineCliCommand;
} = {
  registry: builder.registry,
  run: builder.run,
  define: defineCliCommand
};

/** Добавляет псевдонимы до регистрации обработчика. Основной путь остаётся в поле path. */
function defineCliCommand<
  const TSchema extends OptionsSchema,
  const TPath extends CommandPath,
  TResult extends TerminalCommandOutput
>(definition: CommandDefinition<TSchema, undefined, TResult, TPath, undefined, never>) {
  // icore связывает обработчик с исходным дескриптором при вызове define.
  const [, ...aliases] = commandPathAliases(definition.path);

  return builder.define({ ...definition, aliases });
}
