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
import type { TInvestOptions } from '../../application/dto/t-invest-options';
import { command } from '../cli/contract';
import { openSdk } from './sdk-command-lifecycle';

/** Позволяет проверить команду с её собственным набором методов SDK без подключения к API. */
export function createCommandRunner<Sdk extends { close(): void }>(
  definition: DefinedCommand<
    OptionsSchema, Sdk | undefined, TerminalCommandOutput, CommandPath, 'sdk'
  >,
  createSdk: (options: TInvestOptions) => Sdk
) {
  return async (argv: readonly string[]): Promise<string> => {
    let stdout = '';
    const app = createTerminalApp({
      commands: command.registry([definition]),
      output: createOutput({
        stdout: {
          write(chunk) {
            stdout += chunk;
          }
        }
      }),
      createContext({ options }, scope) {
        return openSdk(options, scope, createSdk);
      },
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
