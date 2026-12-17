/**
 * Открывает одно подключение для подготовленной команды или сервиса.
 * Сроком жизни подключения управляет icore, включая запись результата в stdout.
 */

import type { ResourceScope } from 'icore';
import type { TInvestOptions } from '../../application/dto/t-invest-options';
import { resolveSdkOptionsFromCommandOptions, type SdkCommandOptions } from '../args/sdk-options';

type ManagedSdk<Sdk> = Sdk & { close(): void };

/** Только фабрика и владелец подключения должны знать, как закрыть SDK. */
export type SdkFactory<Sdk> = (
  options: TInvestOptions
) => ManagedSdk<Sdk> | Promise<ManagedSdk<Sdk>>;

/** Регистрирует закрытие сразу после создания SDK, до передачи управления обработчику. */
export async function openSdk<Sdk>(
  options: SdkCommandOptions,
  scope: ResourceScope,
  createSdk: SdkFactory<Sdk>
): Promise<Sdk> {
  const sdk = await createSdk(resolveSdkOptionsFromCommandOptions(options));

  scope.defer(() => sdk.close());

  return sdk;
}
