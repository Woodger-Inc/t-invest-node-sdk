/**
 * Version-модуль обслуживает presentation-контракт для вывода версии пакета.
 *
 * Здесь допустимы:
 * - сборка стабильного текстового ответа для CLI;
 * - чтение package metadata без запуска SDK runtime.
 *
 * Здесь не должно быть bootstrap-инициализации, gRPC wiring или логики
 * SDK-команд.
 */

import packageJson from '../../../package.json';

export const cliName =
  't-invest-node-sdk' satisfies keyof typeof packageJson.bin;
export const cliVersion = packageJson.version;

/** Формирует единственную строку с именем исполняемого файла и версией установленного пакета. */
export function renderVersionInfo(): string {
  return `${cliName} ${cliVersion}\n`;
}
