/**
 * Модуль получает параметры подключения API-команды из CLI и окружения.
 *
 * Здесь допустимы:
 * - чтение `--token`, `--endpoint`, `--app-name`, `--insecure`;
 * - поиск token и endpoint в переменных окружения;
 * - создание `TInvestOptions` для обработчика команды.
 *
 * Здесь не должно быть создания `TInvestNodeSDK` или вызовов API.
 */

import type { TInvestOptions } from '../../application/dto/t-invest-options';
import { CliUsageError } from 'icore';

/**
 * Общие параметры подключения CLI; пропущенные token и endpoint дополняются из
 * окружения.
 */
export type SdkCommandOptions = {
  token?: string | undefined;
  endpoint?: string | undefined;
  'app-name'?: string | undefined;
  insecure?: boolean | undefined;
};

/** Считает пустую переменную окружения пропущенной, остальные значения возвращает без изменений. */
function stringFromEnv(env: NodeJS.ProcessEnv, name: string): string | undefined {
  const value = env[name];

  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  return value;
}

/**
 * Обращается к окружению только при пропуске опции. Явно заданная пустая строка вызывает ошибку.
 */
function requiredCliOrEnvValue(
  cliValue: string | undefined,
  env: NodeJS.ProcessEnv,
  envName: string,
  optionName: string
): string {
  const value = cliValue ?? stringFromEnv(env, envName);

  if (value === undefined || value.trim() === '') {
    throw new CliUsageError(`Expected '--${optionName}' or ${envName}`);
  }

  return value;
}

/** Требует токен и адрес из CLI или окружения. Отключает TLS только при явном --insecure. */
export function resolveSdkOptionsFromCommandOptions(
  options: SdkCommandOptions,
  env: NodeJS.ProcessEnv = process.env
): TInvestOptions {
  const token = requiredCliOrEnvValue(
    options.token,
    env,
    'T_INVEST_TOKEN',
    'token'
  );

  const endpoint = requiredCliOrEnvValue(
    options.endpoint,
    env,
    'T_INVEST_ENDPOINT',
    'endpoint'
  );

  const appName = options['app-name'];
  const insecure = options.insecure;

  return {
    token,
    endpoint,
    ...(appName === undefined ? {} : { appName }),
    ...(insecure === true ? { useSsl: false } : {})
  };
}
