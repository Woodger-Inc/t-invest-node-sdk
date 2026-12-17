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
import { command } from '../../cli/contract';
import { resolveSdkOptionsFromCommandOptions } from '../../args';
import { positiveSafeIntegerOption, withSdkOptions } from '../../args/command-options';
import { TInvestNodeSDK } from '../../t-invest-node-sdk';
import { parseStreamRunConfig, type StreamRunRuntime } from './config';
import { streamRunFormats } from './reporter';
import {
  runStreamRunSession,
  type StreamRunClock,
  type StreamRunElapsedClock,
  type StreamRunSdkFactory
} from './stream-session';

type StreamRunConfigReader = (path: string) => Promise<string>;

type StreamRunDependencies = {
  createSdk?: StreamRunSdkFactory;
  readConfig?: StreamRunConfigReader;
  now?: StreamRunClock;
  elapsedNow?: StreamRunElapsedClock;
};

type StreamRunOptions = InferOptions<typeof streamRunOptionsSchema>;
type StreamRunProvidedOptions = InferProvidedOptions<typeof streamRunOptionsSchema>;

const streamRunCommandPath = ['stream', 'run'] as const;
const defaultStreamRunSdkFactory: StreamRunSdkFactory = (options) =>
  new TInvestNodeSDK(options);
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

export function createStreamRunCommand(dependencies: StreamRunDependencies = {}) {
  const createSdk = dependencies.createSdk ?? defaultStreamRunSdkFactory;
  const readConfig = dependencies.readConfig ?? defaultStreamRunConfigReader;
  const now = dependencies.now ?? (() => new Date());
  const elapsedNow = dependencies.elapsedNow ?? (() => performance.now());

  return command.define({
    path: streamRunCommandPath,
    options: streamRunOptionsSchema,
    async handle({ options, provided }) {
      const config = parseStreamRunConfig(await readConfig(options.config));
      const runtime = resolveStreamRunRuntime(config.runtime, options, provided);
      const sdkOptions = resolveSdkOptionsFromCommandOptions(options);

      return runStreamRunSession(config, runtime, sdkOptions, {
        createSdk,
        now,
        elapsedNow
      });
    }
  });
}

export const streamRunCommand = createStreamRunCommand();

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
