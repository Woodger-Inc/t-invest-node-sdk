import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { defaultConfig } from '../sdk-config';
import {
  assertSideEffectConfirmed,
  parseOptionalPositiveQuotationOption,
  parsePositiveQuotationOption
} from './side-effect-args';

describe('side-effect-args', () => {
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

  describe('parsePositiveQuotationOption', () => {
    test('parses decimal values into generated quotation', () => {
      assert.deepEqual(parsePositiveQuotationOption('100', 'price'), {
        units: 100,
        nano: 0
      });
      assert.deepEqual(parsePositiveQuotationOption('100.25', 'price'), {
        units: 100,
        nano: 250_000_000
      });
      assert.deepEqual(parsePositiveQuotationOption('0.000000001', 'price'), {
        units: 0,
        nano: 1
      });
    });

    test('preserves the maximum safe units with nine fractional digits', () => {
      assert.deepEqual(
        parsePositiveQuotationOption('9007199254740991.999999999', 'price'),
        {
          units: 9_007_199_254_740_991,
          nano: 999_999_999
        }
      );
    });

    test('rejects units outside the safe integer range', () => {
      for (const value of ['9007199254740992', '9007199254740993.000000001']) {
        assert.throws(
          () => parsePositiveQuotationOption(value, 'price'),
          /Expected '--price' as decimal greater than 0 with up to 9 fractional digits/
        );
      }
    });

    test('rejects zero, negative and unsupported decimal forms', () => {
      assert.throws(
        () => parsePositiveQuotationOption('0', 'price'),
        /Expected '--price' as decimal greater than 0 with up to 9 fractional digits/
      );
      assert.throws(
        () => parsePositiveQuotationOption('-1', 'price'),
        /Expected '--price' as decimal greater than 0 with up to 9 fractional digits/
      );
      assert.throws(
        () => parsePositiveQuotationOption('1.1234567890', 'price'),
        /Expected '--price' as decimal greater than 0 with up to 9 fractional digits/
      );
      assert.throws(
        () => parsePositiveQuotationOption('1e2', 'price'),
        /Expected '--price' as decimal greater than 0 with up to 9 fractional digits/
      );
    });
  });

  describe('parseOptionalPositiveQuotationOption', () => {
    test('keeps missing values undefined', () => {
      assert.equal(
        parseOptionalPositiveQuotationOption(undefined, 'price'),
        undefined
      );
    });
  });
});
