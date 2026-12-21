/**
 * Команды `stream run` и `stream record` используют одну потоковую сессию.
 * Первая передаёт строки в stdout через icore, вторая записывает их в файл.
 *
 * Здесь допустимы:
 * - чтение конфигурации потока и применение параметров CLI;
 * - передача проверенных настроек в потоковую сессию;
 *
 * Здесь не должно быть JSONL event formatting rules или transport adapter
 * logic.
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CliUsageError, type InferOptions, type InferProvidedOptions } from 'icore';
import { writeStreamLines } from '../../../infrastructure/stream-recording';
import { defineSdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { parseStreamRunConfig } from './config';
import type { StreamRuntime } from './runtime-options';
import { streamRunFormats } from './reporter';
import {
  runStreamRunSession,
  type StreamRunClock,
  type StreamRunElapsedClock,
  type StreamRunSdk
} from './stream-session';

type StreamRunConfigReader = (path: string) => Promise<string>;

type StreamRunDependencies = {
  readConfig?: StreamRunConfigReader;
  now?: StreamRunClock;
  elapsedNow?: StreamRunElapsedClock;
};

type StreamRunOptions = InferOptions<typeof streamRunOptionsSchema>;
type StreamRunProvidedOptions = InferProvidedOptions<typeof streamRunOptionsSchema>;

const defaultStreamRunConfigReader: StreamRunConfigReader = (path) =>
  readFile(path, 'utf8');

const streamRunOptionsSchema = withSdkOptions({
  config: {
    type: 'string',
    required: true
  },
  'max-events': {
    ...positiveSafeIntegerOption
  },
  'duration-ms': {
    ...positiveSafeIntegerOption
  },
  'idle-timeout-ms': {
    ...positiveSafeIntegerOption
  },
  'include-pings': {
    type: 'boolean'
  },
  raw: {
    type: 'boolean'
  },
  format: {
    type: 'string',
    choices: streamRunFormats,
    default: 'jsonl'
  }
} as const);

/** Проверяет конфигурацию и параметры обеих команд до открытия SDK. */
async function prepareStream(
  options: StreamRunOptions,
  provided: StreamRunProvidedOptions,
  dependencies: StreamRunDependencies = {}
) {
  const readConfig = dependencies.readConfig ?? defaultStreamRunConfigReader;
  const now = dependencies.now ?? (() => new Date());
  const elapsedNow = dependencies.elapsedNow ?? (() => performance.now());
  const config = parseStreamRunConfig(await readConfig(options.config));
  const runtime = applyRuntimeOverrides(config.runtime, options, provided);

  return { config, runtime, clocks: { now, elapsedNow } };
}

/** Возвращает события для вывода через icore. */
export function createStreamRunCommand(dependencies: StreamRunDependencies = {}) {
  return defineSdkCommand(
    {
      path: ['stream', 'run'],
      options: streamRunOptionsSchema,
      prepare({ options, provided }) {
        return prepareStream(options, provided, dependencies);
      }
    },
    (sdk: StreamRunSdk, { config, runtime, clocks }) =>
      runStreamRunSession(config, runtime, sdk, clocks)
  );
}

export const streamRunCommand = createStreamRunCommand();

export const streamRecordCommand = defineSdkCommand(
  {
    path: ['stream', 'record'],
    options: {
      ...streamRunOptionsSchema,
      file: { type: 'string', required: true },
      overwrite: { type: 'boolean' }
    } as const,
    async prepare({ options, provided }) {
      if (
        resolve(options.file) === resolve(options.config)
        || (options.overwrite && await isConfigAlias(options.file, options.config))
      ) {
        throw new CliUsageError("'--file' and '--config' must refer to different files");
      }

      return prepareStream(options, provided);
    }
  },
  async (sdk: StreamRunSdk, { config, runtime, clocks }, options) => {
    const lines = runStreamRunSession(config, runtime, sdk, clocks);

    await writeStreamLines(options.file, lines, { overwrite: options.overwrite === true });

    return undefined;
  }
);

/** Разные пути могут вести к одному файлу через ссылку или каталог с другим написанием. */
async function isConfigAlias(file: string, config: string): Promise<boolean> {
  const { createFs } = await import('pwd-fs');
  const files = createFs();
  const target = await files.statIfExists(file);

  if (!target) {
    return false;
  }

  const source = await files.stat(config);

  return target.dev === source.dev && target.ino === source.ino;
}

/** Заменяет настройки файла только явно переданными параметрами запуска. */
function applyRuntimeOverrides(
  runtime: StreamRuntime,
  options: StreamRunOptions,
  provided: StreamRunProvidedOptions
): StreamRuntime {
  return {
    ...runtime,
    format: options.format,
    maxEvents: options['max-events'] ?? runtime.maxEvents,
    durationMs: options['duration-ms'] ?? runtime.durationMs,
    idleTimeoutMs: options['idle-timeout-ms'] ?? runtime.idleTimeoutMs,
    includePings: provided['include-pings']
      ? options['include-pings'] === true
      : runtime.includePings,
    raw: provided.raw ? options.raw === true : runtime.raw
  };
}
