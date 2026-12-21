/**
 * Собирает вывод одной команды в память и возвращает исходную ошибку тесту.
 * Сценарий задаёт аргументы и реализацию SDK, а icore управляет выполнением.
 */

import {
  createOutput,
  createTerminalApp,
  type CommandPath,
  type DefinedCommand,
  type OptionsSchema,
  type TerminalCommandOutput
} from 'icore';
import { createCliOptions } from '../cli/app';
import { command } from '../cli/contract';

/** Позволяет проверить команду с её собственным набором методов SDK без подключения к API. */
export function createCommandRunner<Sdk>(
  definition: DefinedCommand<
    OptionsSchema, Sdk | undefined, TerminalCommandOutput, CommandPath, 'sdk'
  >,
  createSdk: () => NoInfer<Sdk>
) {
  const commands = command.registry([definition]);

  return async (argv: readonly string[]): Promise<string> => {
    let stdout = '';
    const output = createOutput({
      stdout: {
        write(chunk) {
          stdout += chunk;
        }
      }
    });
    const app = createTerminalApp({
      commands,
      ...createCliOptions<Sdk>(output, () => ({
        close: () => undefined,
        ...createSdk()
      })),
      errorPolicy: {
        renderError(error) {
          throw error;
        }
      }
    });

    await app.run(argv);

    return stdout;
  };
}
