/**
 * Модуль utility CLI-команды `dev compile-proto`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - делегирование генерации в bootstrap proto compiler;
 *
 * Здесь не должно быть SDK wiring, generated API request logic или
 * post-processing generated sources.
 */

import { defineUtilityCommand } from '../../cli/contract';

export const compileProtoCommand = defineUtilityCommand({
  path: ['dev', 'compile-proto'],
  options: {},
  async handle() {
    const { compileProtoContracts } = await loadProtoCompiler();

    compileProtoContracts();

    return undefined;
  }
});

/** Зависимости генератора установлены только в рабочей копии SDK. */
async function loadProtoCompiler() {
  try {
    return await import('../../proto/compile-proto.js');
  }
  catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'MODULE_NOT_FOUND') {
      throw new Error(
        'Run dev compile-proto in the SDK repository after npm ci with Node.js 24.8.0 or later.',
        { cause: error }
      );
    }

    throw error;
  }
}
