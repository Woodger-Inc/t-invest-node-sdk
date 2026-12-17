/**
 * Запускает CLI с полным реестром команд и загружает SDK только для обращений к API.
 * Подготовкой команды и завершением вывода управляет терминальное приложение.
 */

import { createOutput, createTerminalApp, type Output } from 'icore';
import { createCliOptions } from './app';
import { commandLineCommands } from './registry';

/** Возвращает код завершения после записи результата и освобождения ресурсов команды. */
export async function runCli(
  argv: readonly string[] = [],
  io: Output = createOutput()
): Promise<number> {
  const app = createTerminalApp({
    commands: commandLineCommands,
    ...createCliOptions(io, async (options) => {
      const { TInvestNodeSDK } = await import('../t-invest-node-sdk.js');

      return new TInvestNodeSDK(options);
    })
  });

  return app.run(argv.length === 0 ? ['--help'] : argv);
}
