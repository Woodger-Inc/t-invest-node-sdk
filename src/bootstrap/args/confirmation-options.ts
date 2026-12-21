/** Проверка --confirm до открытия SDK для команд, которые изменяют данные. */
import { CliUsageError } from 'icore';
import { defaultConfig } from '../sdk-config';

export const sideEffectConfirmationOptionsSchema = {
  confirm: {
    type: 'boolean'
  }
} as const;

/** Прерывает изменяющую данные команду до вызова SDK, если настройки требуют --confirm. */
export function assertSideEffectConfirmed(
  confirm: boolean | undefined,
  requireConfirmation: boolean = defaultConfig.requireSideEffectConfirmation
): void {
  if (requireConfirmation && confirm !== true) {
    throw new CliUsageError(
      "Expected '--confirm' to execute side-effect command"
    );
  }
}
