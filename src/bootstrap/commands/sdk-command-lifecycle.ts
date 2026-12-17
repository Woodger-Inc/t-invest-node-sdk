/**
 * Открывает одно подключение для подготовленной команды или сервиса.
 * Сроком жизни подключения управляет icore, включая запись результата в stdout.
 */

import type { ResourceScope } from 'icore';
import type { TInvestOptions } from '../../application/dto/t-invest-options';
import { resolveSdkOptionsFromCommandOptions, type SdkCommandOptions } from '../args/sdk-options';

/** Регистрирует закрытие сразу после создания SDK, до передачи управления обработчику. */
export function openSdk<Sdk extends { close(): void }>(
  options: SdkCommandOptions,
  scope: ResourceScope,
  createSdk: (options: TInvestOptions) => Sdk
): Sdk {
  const sdk = createSdk(resolveSdkOptionsFromCommandOptions(options));

  scope.defer(() => sdk.close());

  return sdk;
}
