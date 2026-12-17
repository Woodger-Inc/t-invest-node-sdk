import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { ClientError, Status } from 'nice-grpc';
import { isSdkError, SdkError, SdkErrorCode } from '../../../application/errors/sdk-error';
import { mapSdkCallError } from './sdk-call-error';

const path = '/test.Service/Method';

describe('mapSdkCallError', () => {
  test('преобразует provider gRPC error в публичный контракт', () => {
    const providerError = new ClientError(
      path,
      Status.UNAUTHENTICATED,
      'invalid token'
    );

    const error = mapSdkCallError(
      providerError,
      path,
      undefined,
      true,
      4_194_304
    );

    assert.ok(isSdkError(error, SdkErrorCode.Unauthenticated));
    assert.equal(error.source, 'grpc');
    assert.equal(error.path, path);
    assert.equal(error.details, 'invalid token');
    assert.equal(error.cause, providerError);
  });

  test('отличает локальное превышение receive limit от provider quota', () => {
    const localError = new ClientError(
      path,
      Status.RESOURCE_EXHAUSTED,
      `Received message that decompresses to a size larger than 4194304`
    );
    const providerError = new ClientError(
      path,
      Status.RESOURCE_EXHAUSTED,
      'provider quota exhausted'
    );

    const mappedLocalError = mapSdkCallError(
      localError,
      path,
      undefined,
      true,
      4_194_304
    );
    const mappedProviderError = mapSdkCallError(
      providerError,
      path,
      undefined,
      true,
      4_194_304
    );

    assert.ok(isSdkError(mappedLocalError, SdkErrorCode.ResourceExhausted));
    assert.equal(mappedLocalError.source, 'sdk');
    assert.equal(mappedLocalError.cause, localError);
    assert.ok(isSdkError(mappedProviderError, SdkErrorCode.ResourceExhausted));
    assert.equal(mappedProviderError.source, 'grpc');
  });

  test('отличает TLS verification failure от сетевого UNAVAILABLE', () => {
    const tlsError = new ClientError(
      path,
      Status.UNAVAILABLE,
      'self-signed certificate in certificate chain'
    );
    const networkError = new ClientError(
      path,
      Status.UNAVAILABLE,
      'No connection established. Last error: connect ECONNREFUSED'
    );

    const mappedTlsError = mapSdkCallError(
      tlsError,
      path,
      undefined,
      true,
      4_194_304
    );
    const mappedNetworkError = mapSdkCallError(
      networkError,
      path,
      undefined,
      true,
      4_194_304
    );

    assert.ok(isSdkError(mappedTlsError, SdkErrorCode.Unavailable));
    assert.equal(mappedTlsError.source, 'tls');
    assert.ok(isSdkError(mappedNetworkError, SdkErrorCode.Unavailable));
    assert.equal(mappedNetworkError.source, 'grpc');
  });

  test('не классифицирует certificate-like сообщение как TLS без SSL', () => {
    const transportError = new ClientError(
      path,
      Status.UNAVAILABLE,
      'self-signed certificate in certificate chain'
    );

    const error = mapSdkCallError(
      transportError,
      path,
      undefined,
      false,
      4_194_304
    );

    assert.ok(isSdkError(error, SdkErrorCode.Unavailable));
    assert.equal(error.source, 'grpc');
  });

  test(
    'keeps certificate codes inside provider errors in the gRPC source',
    () => {
      const providerError = new ClientError(
        path,
        Status.UNAVAILABLE,
        'provider backend certificate rotation failed: CERT_HAS_EXPIRED'
      );

      const error = mapSdkCallError(
        providerError,
        path,
        undefined,
        true,
        4_194_304
      );

      assert.ok(isSdkError(error, SdkErrorCode.Unavailable));
      assert.equal(error.source, 'grpc');
      assert.equal(error.details, providerError.details);
      assert.equal(error.cause, providerError);
    }
  );

  test('recognizes exact TLS diagnostics and certificate details in connection errors', () => {
    for (
      const details of [
        'No connection established. Last error: CERT_HAS_EXPIRED',
        'No connection established. Last error: certificate has expired',
        'CERT_HAS_EXPIRED',
        '  CERT_HAS_EXPIRED  ',
        '  CERTIFICATE HAS EXPIRED  '
      ]
    ) {
      const error = mapSdkCallError(
        new ClientError(path, Status.UNAVAILABLE, details),
        path,
        undefined,
        true,
        4_194_304
      );

      assert.ok(isSdkError(error, SdkErrorCode.Unavailable));
      assert.equal(error.source, 'tls');
    }
  });

  test('преобразует отмену вызова и сохраняет её причину', () => {
    const controller = new AbortController();
    const cause = new Error('cancelled');

    cause.name = 'AbortError';
    controller.abort(cause);

    const error = mapSdkCallError(
      cause,
      path,
      controller.signal,
      true,
      4_194_304
    );

    assert.ok(isSdkError(error, SdkErrorCode.Cancelled));
    assert.equal(error.source, 'abort');
    assert.equal(error.cause, cause);
  });

  test('сохраняет готовые SDK errors и неизвестные исключения', () => {
    const sdkError = new SdkError(
      SdkErrorCode.InvalidArgument,
      'invalid',
      { source: 'sdk' }
    );
    const unknownError = new Error('unknown');

    assert.equal(
      mapSdkCallError(
        sdkError,
        path,
        undefined,
        true,
        4_194_304
      ),
      sdkError
    );
    assert.equal(
      mapSdkCallError(
        unknownError,
        path,
        undefined,
        true,
        4_194_304
      ),
      unknownError
    );
  });
});
