/**
 * Модуль CLI error policy нормализует terminal errors и process-style exit
 * code.
 *
 * Здесь допустимы:
 * - narrowing `IcoreError` по стабильному code/details contract;
 * - преобразование Error и неизвестных thrown values в строку;
 * - сохранение стабильного newline-контракта CLI errors;
 * - выбор exit code без записи в stdout/stderr.
 *
 * Здесь не должно быть command execution, stdout/stderr writes или SDK wiring.
 */

import { isIcoreError, isUsageError, type TerminalErrorPolicy } from 'icore';
import { renderCliHelp } from './help';

export const cliExitCodes = {
  success: 0,
  runtimeError: 1,
  usageError: 2
} as const;

/** Готовит сообщение для stderr без стека. Для неизвестной команды добавляет общую справку. */
export function renderCommandError(error: unknown): string {
  if (isIcoreError(error, 'UNKNOWN_COMMAND')) {
    const command = error.details.reason === 'unresolved'
      ? error.details.command
      : formatCommandPositionals(error.details.positionals);

    return `Unknown command: ${command}\n\n${renderCliHelp()}`;
  }

  if (isIcoreError(error, 'UNEXPECTED_ARGUMENT')) {
    // Опция перед путём может содержать токен. В подсказку попадает только её имя.
    const [flag] = error.details.argument.split('=', 1);

    if (flag === '--h' || flag === '--no-h') {
      return `Unexpected option '${flag}', use '--help' or '-h'\n`;
    }

    if (flag === '--v' || flag === '--no-v') {
      return `Unexpected option '${flag}', use '--version' or '-v'\n`;
    }

    if (error.details.reason === 'option-before-command') {
      return `Unexpected option '${flag}', specify the full command path before options\n`;
    }
  }

  if (error instanceof Error) {
    return `${error.message}\n`;
  }

  return `${String(error)}\n`;
}

/** Различает ошибки аргументов и сбои выполнения для вызывающих CLI скриптов. */
export function resolveCommandExitCode(error: unknown): number {
  return isUsageError(error)
    ? cliExitCodes.usageError
    : cliExitCodes.runtimeError;
}

export const terminalErrorPolicy: TerminalErrorPolicy<unknown> = {
  renderError: renderCommandError,
  resolveExitCode: resolveCommandExitCode
};

/** Обозначает отсутствующую команду как <empty>, чтобы отличить её от неизвестного имени. */
function formatCommandPositionals(positionals: readonly string[]): string {
  return positionals.length === 0 ? '<empty>' : positionals.join(' ');
}
