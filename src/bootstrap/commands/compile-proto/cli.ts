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
    const { compileProtoContracts } = await import('../../proto/compile-proto.js');

    compileProtoContracts();

    return undefined;
  }
});
