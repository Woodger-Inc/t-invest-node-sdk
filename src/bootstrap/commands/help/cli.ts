/**
 * Модуль utility CLI-команды `help`.
 *
 * Здесь допустимы:
 * - объявление command path и option schema;
 * - вызов bootstrap helper-а, который формирует utility output;
 * - возврат строки без обращения к provider API;
 *
 * Здесь не должно быть SDK wiring или generated API request logic.
 */

import { defineUtilityCommand } from '../../cli/contract';
import { renderHelp } from '../../cli/help';

export const helpCommand = defineUtilityCommand({
  path: ['help'],
  options: {},
  allowExtraPositionals: true,
  handle({ positionals }) {
    return renderHelp(positionals);
  }
});
