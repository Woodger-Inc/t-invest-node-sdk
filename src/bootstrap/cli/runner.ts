/**
 * Запускает команды и сервисы через терминальное приложение icore.
 * Справка и версия доступны без подключения к API. Команды получают SDK
 * после проверки аргументов и подготовки запроса.
 */

import { createOutput, createTerminalApp, type Output } from 'icore';
import { openSdk } from '../commands/sdk-command-lifecycle';
import { terminalErrorPolicy } from './error';
import { renderHelp } from './help';
import { commandLineCommands, resolveCommandWarnings } from './registry';
import { renderVersionInfo } from './version';

/** Возвращает код завершения после записи результата и освобождения ресурсов команды. */
export async function runCli(
  argv: readonly string[] = [],
  io: Output = createOutput()
): Promise<number> {
  const app = createTerminalApp({
    commands: commandLineCommands,
    output: io,
    errorPolicy: terminalErrorPolicy,
    shortcuts: {
      help: ({ path }) => renderHelp(path),
      version: renderVersionInfo
    },
    async createContext(prepared, scope) {
      if (prepared.metadata !== 'sdk') {
        return undefined;
      }

      for (const warning of resolveCommandWarnings(prepared.name, prepared.provided)) {
        await io.error(warning);
      }

      const { TInvestNodeSDK } = await import('../t-invest-node-sdk.js');

      return openSdk(prepared.options, scope, (options) => new TInvestNodeSDK(options));
    }
  });

  return app.run(argv.length === 0 ? ['--help'] : argv);
}
