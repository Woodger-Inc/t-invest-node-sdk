/**
 * Модуль CLI runner владеет глобальными help/version shortcuts и
 * stdout/stderr wiring.
 *
 * API-команды запускаются через `icore` terminal app. Схемы опций и проверки
 * конкретных команд задаются в модулях команд.
 */

import {
  CliUsageError,
  createOutput,
  createTerminalApp,
  isIcoreError,
  mergeOptionsSchema,
  parseArgv,
  parseOptionsSubsetDetailed,
  type Output,
  type OptionsSchema,
  type RawOptionValue
} from 'icore';
import { helpCommand } from '../commands/help/cli';
import { versionCommand } from '../commands/version/cli';
import { command } from './contract';
import { terminalErrorPolicy } from './error';
import { isHelpRequested } from './help';
import { isVersionRequested } from './version';

const bootstrapOptionsSchema = {
  help: {
    type: 'boolean',
    alias: 'h'
  },
  version: {
    type: 'boolean',
    alias: 'v'
  },
  insecure: {
    type: 'boolean'
  }
} as const satisfies OptionsSchema;

const bootstrapOptionNames = Object.keys(bootstrapOptionsSchema);

// Служебный registry запускает быстрые вызовы через общий terminal lifecycle,
// не загружая API-команды и транспорт SDK.
const bootstrapCommands = command.registry([helpCommand, versionCommand]);

/** Проверяет общие флаги до загрузки команд и сохраняет остальные опции для их собственных схем. */
export function parseCliInput(argv: readonly string[]) {
  const parsedArgv = parseArgv(argv, bootstrapOptionsSchema);

  rejectUndocumentedLongAliases(parsedArgv.options);
  // Опции конкретной команды проверит полный registry после выбора команды.
  parseOptionsSubsetDetailed(bootstrapOptionsSchema, parsedArgv.options);

  return parsedArgv;
}

/** Отклоняет запись коротких флагов с двумя дефисами и подсказывает допустимые варианты. */
function rejectUndocumentedLongAliases(options: Record<string, RawOptionValue>): void {
  const replacements: Readonly<Record<string, string>> = {
    h: "'--help' or '-h'",
    'no-h': "'--help' or '-h'",
    v: "'--version' or '-v'",
    'no-v': "'--version' or '-v'"
  };

  for (const [name, replacement] of Object.entries(replacements)) {
    if (Object.hasOwn(options, name)) {
      throw new CliUsageError(
        `Unexpected option '--${name}'; use ${replacement}`
      );
    }
  }
}

/**
 * Направляет сообщения в переданные потоки вывода и возвращает код завершения, не завершая
 * процесс.
 */
export async function runCli(
  argv: readonly string[] = [],
  io: Output = createOutput()
): Promise<number> {
  const bootstrapApp = createTerminalApp({
    commands: bootstrapCommands,
    output: io,
    errorPolicy: terminalErrorPolicy
  });

  let parsedArgv: ReturnType<typeof parseCliInput>;

  try {
    parsedArgv = parseCliInput(argv);

    rejectUnsupportedShortcutOptions(
      parsedArgv.positionals,
      parsedArgv.options
    );
  }
  catch (error) {
    return bootstrapApp.reportError(error, {
      phase: 'external',
      args: argv
    });
  }

  // Глобальные флаги обрабатываются до запуска команды, чтобы `--help` и
  // `--version` не требовали SDK credentials и обязательных опций команды.
  if (isHelpRequested(parsedArgv.options)) {
    // Разделитель сохраняет буквальные аргументы после исходного `--`.
    return bootstrapApp.run(['help', '--', ...parsedArgv.positionals]);
  }

  if (isVersionRequested(parsedArgv.options)) {
    return bootstrapApp.run(['version']);
  }

  if (parsedArgv.positionals.length === 0) {
    return bootstrapApp.run(['help']);
  }

  let registry: typeof import('./registry.js');

  try {
    registry = await import('./registry.js');
  }
  catch (error) {
    return bootstrapApp.reportError(error, {
      phase: 'external',
      args: argv
    });
  }

  const app = createTerminalApp({
    commands: registry.commandLineCommands,
    output: io,
    errorPolicy: terminalErrorPolicy
  });

  let prepared: Awaited<ReturnType<typeof app.prepare>>;

  try {
    prepared = await app.prepare(argv).catch((error: unknown) => {
      if (
        isIcoreError(error, 'UNEXPECTED_ARGUMENT')
        && error.details.reason === 'option-before-command'
      ) {
        return app.prepare(moveCommandPathToStart(argv, app.commands));
      }

      throw error;
    });
  }
  catch (error) {
    return app.reportError(error, {
      phase: 'prepare',
      args: argv
    });
  }

  try {
    for (
      const warning of registry.resolveCommandWarnings(prepared.name, prepared.provided)
    ) {
      await app.output.error(warning);
    }
  }
  catch (error) {
    return app.reportError(error, {
      phase: 'write',
      args: argv,
      prepared
    });
  }

  return app.runPrepared(prepared);
}

// icore 4 ожидает полный путь перед опциями. Для прежнего синтаксиса
// учитываем схемы команд, чтобы флаг вроде --raw не поглотил следующее слово.
function moveCommandPathToStart(
  argv: readonly string[],
  commands: typeof import('./registry.js').commandLineCommands
): string[] {
  const schema = mergeOptionsSchema({}, ...commands.definitions.map(({ options }) => options));
  const parsed = parseArgv(argv, schema);
  const { matchedPath, positionals } = commands.resolve(parsed.positionals);
  const args: string[] = [...matchedPath];

  for (const [name, raw] of Object.entries(parsed.options)) {
    const values = typeof raw === 'object' ? raw : [raw];

    for (const value of values) {
      if (typeof value === 'string') {
        args.push(`--${name}=${value}`);
      }
      else {
        args.push(value ? `--${name}` : `--no-${name}`);
      }
    }
  }

  return [...args, '--', ...positionals];
}

/** Отклоняет опции команд при запросе версии или запуске без пути команды. */
function rejectUnsupportedShortcutOptions(
  positionals: readonly string[],
  options: Record<string, RawOptionValue>
): void {
  if (positionals.length > 0 && !isVersionRequested(options)) {
    return;
  }

  for (const name of Object.keys(options)) {
    if (!bootstrapOptionNames.includes(name)) {
      throw new CliUsageError(`Unexpected option '--${name}'`);
    }
  }
}
