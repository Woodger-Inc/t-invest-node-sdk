import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { defaultConfig } from '../sdk-config';
import { assertSideEffectConfirmed } from './confirmation-options';

describe('assertSideEffectConfirmed', () => {
  test('requires explicit confirmation by default', () => {
    assert.doesNotThrow(() => assertSideEffectConfirmed(true));
    assert.throws(
      () => assertSideEffectConfirmed(false),
      /Expected '--confirm' to execute side-effect command/
    );
    assert.throws(
      () => assertSideEffectConfirmed(undefined),
      /Expected '--confirm' to execute side-effect command/
    );
  });

  test('accepts missing confirmation when config policy disables it', () => {
    assert.doesNotThrow(() => assertSideEffectConfirmed(undefined, false));
    assert.doesNotThrow(() => assertSideEffectConfirmed(false, false));
  });

  test('uses default config policy when explicit policy is omitted', () => {
    const previousPolicy = defaultConfig.requireSideEffectConfirmation;

    try {
      defaultConfig.requireSideEffectConfirmation = false;

      assert.doesNotThrow(() => assertSideEffectConfirmed(undefined));
      assert.doesNotThrow(() => assertSideEffectConfirmed(false));
    }
    finally {
      defaultConfig.requireSideEffectConfirmation = previousPolicy;
    }
  });
});
