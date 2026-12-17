/**
 * Общие настройки терминального приложения для CLI и отдельных команд.
 * Выбор реестра и реализация SDK остаются у вызывающего кода.
 */

import type { DefinedCommand, Output, PreparedCommand, ResourceScope } from 'icore';
import { openSdk, type SdkFactory } from '../commands/sdk-command-lifecycle';
import { terminalErrorPolicy } from './error';
import { renderHelp } from './help';
import { renderVersionInfo } from './version';

/** Включает справку и версию до подготовки запроса и открывает SDK только для команд API. */
export function createCliOptions<Sdk>(output: Output, createSdk: SdkFactory<Sdk>) {
  return {
    output,
    errorPolicy: terminalErrorPolicy,
    shortcuts: {
      help: ({ path }: { path: readonly string[] }) => renderHelp(path),
      version: renderVersionInfo
    },
    async createContext(prepared: PreparedCommand<DefinedCommand>, scope: ResourceScope) {
      const { metadata, options, provided, command } = prepared;

      if (metadata !== 'sdk') {
        return undefined;
      }

      // Предлагаем замену только для команд, которые принимают оба имени фильтра.
      if (provided['figi'] && Object.hasOwn(command.options, 'instrument-id')) {
        await output.error(
          "Warning: '--figi' is deprecated for this command; use '--instrument-id' instead.\n"
        );
      }

      return openSdk(options, scope, createSdk);
    }
  };
}
