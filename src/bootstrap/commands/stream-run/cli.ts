/**
 * Модуль CLI-команды `stream run` запускает потоковую сессию с настройками
 * из файла и командной строки.
 *
 * Здесь допустимы:
 * - чтение конфигурации потока и применение параметров CLI;
 * - передача проверенных настроек в потоковую сессию;
 *
 * Здесь не должно быть JSONL event formatting rules или transport adapter
 * logic.
 */

import { readFile } from 'node:fs/promises';
import type { InferOptions, InferProvidedOptions } from 'icore';
import { sdkCommand } from '../../cli/contract';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { parseStreamRunConfig, type StreamRunRuntime } from './config';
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

/** Проверяет файл до открытия SDK и возвращает поток строк для записи через icore. */
export function createStreamRunCommand(dependencies: StreamRunDependencies = {}) {
  const readConfig = dependencies.readConfig ?? defaultStreamRunConfigReader;
  const now = dependencies.now ?? (() => new Date());
  const elapsedNow = dependencies.elapsedNow ?? (() => performance.now());

  return sdkCommand<StreamRunSdk>().define(
    {
      path: ['stream', 'run'],
      options: streamRunOptionsSchema,
      async prepare({ options, provided }) {
        const config = parseStreamRunConfig(await readConfig(options.config));
        const runtime = resolveStreamRunRuntime(config.runtime, options, provided);

        return { config, runtime };
      }
    },
    {
      handle({ context: sdk, payload: { config, runtime } }) {
        return runStreamRunSession(config, runtime, sdk, { now, elapsedNow });
      }
    }
  );
}

export const streamRunCommand = createStreamRunCommand();

/** Заменяет настройки файла только явно переданными параметрами запуска. */
function resolveStreamRunRuntime(
  runtime: StreamRunRuntime,
  options: StreamRunOptions,
  provided: StreamRunProvidedOptions
): StreamRunRuntime {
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
