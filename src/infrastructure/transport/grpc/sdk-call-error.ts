/**
 * Модуль классифицирует ошибки transport call в публичный контракт `SdkError`.
 *
 * Здесь допустимы распознавание gRPC status, локальных codec/receive failures,
 * TLS verification failures и отмены конкретного вызова.
 *
 * Здесь не должно быть retry policy, выполнения middleware или lifecycle SDK.
 */

import { ClientError, Status } from 'nice-grpc';
import {
  isSdkError,
  SdkError,
  SdkErrorCode,
  type SdkErrorSource
} from '../../../application/errors/sdk-error';

const grpcErrorCodes: Partial<Record<Status, SdkErrorCode>> = {
  [Status.CANCELLED]: SdkErrorCode.Cancelled,
  [Status.UNKNOWN]: SdkErrorCode.Unknown,
  [Status.INVALID_ARGUMENT]: SdkErrorCode.InvalidArgument,
  [Status.DEADLINE_EXCEEDED]: SdkErrorCode.DeadlineExceeded,
  [Status.NOT_FOUND]: SdkErrorCode.NotFound,
  [Status.ALREADY_EXISTS]: SdkErrorCode.AlreadyExists,
  [Status.PERMISSION_DENIED]: SdkErrorCode.PermissionDenied,
  [Status.RESOURCE_EXHAUSTED]: SdkErrorCode.ResourceExhausted,
  [Status.FAILED_PRECONDITION]: SdkErrorCode.FailedPrecondition,
  [Status.ABORTED]: SdkErrorCode.Aborted,
  [Status.OUT_OF_RANGE]: SdkErrorCode.OutOfRange,
  [Status.UNIMPLEMENTED]: SdkErrorCode.Unimplemented,
  [Status.INTERNAL]: SdkErrorCode.Internal,
  [Status.UNAVAILABLE]: SdkErrorCode.Unavailable,
  [Status.DATA_LOSS]: SdkErrorCode.DataLoss,
  [Status.UNAUTHENTICATED]: SdkErrorCode.Unauthenticated
};

const tlsCertificateErrorCodes = [
  'CERT_CHAIN_TOO_LONG',
  'CERT_HAS_EXPIRED',
  'CERT_NOT_YET_VALID',
  'CERT_REJECTED',
  'CERT_REVOKED',
  'CERT_SIGNATURE_FAILURE',
  'CERT_UNTRUSTED',
  'CRL_HAS_EXPIRED',
  'CRL_NOT_YET_VALID',
  'CRL_SIGNATURE_FAILURE',
  'DEPTH_ZERO_SELF_SIGNED_CERT',
  'ERR_TLS_CERT_ALTNAME_FORMAT',
  'ERR_TLS_CERT_ALTNAME_INVALID',
  'HOSTNAME_MISMATCH',
  'INVALID_CA',
  'INVALID_PURPOSE',
  'PATH_LENGTH_EXCEEDED',
  'SELF_SIGNED_CERT_IN_CHAIN',
  'UNABLE_TO_GET_CRL',
  'UNABLE_TO_GET_ISSUER_CERT',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE'
];

const tlsCertificateErrorMessages = [
  'certificate has expired',
  'certificate is not yet valid',
  'certificate is not trusted',
  'certificate rejected',
  'certificate revoked',
  'certificate verification failed',
  'certificate verify failed',
  'hostname does not match certificate',
  'hostname/ip does not match certificate',
  'self signed certificate',
  'self-signed certificate',
  'unable to get issuer certificate',
  'unable to get local issuer certificate',
  'unable to verify the first certificate',
  'unable to verify leaf signature'
];

const standaloneTlsCertificateErrorMessages: ReadonlySet<string> = new Set([
  ...tlsCertificateErrorMessages,
  'self signed certificate in certificate chain',
  'self-signed certificate in certificate chain'
]);

const grpcConnectionErrorMarker = 'no connection established. last error:';
const requestSerializationFailurePrefix =
  'Request message serialization failure:';
const responseParsingFailurePrefix = 'Response message parsing error:';
const receivedMessageLargerThanMaxPattern =
  /^Received message larger than max \((\d+) vs (\d+)\)$/;

/**
 * Переводит отмену и ошибки gRPC в SdkError, сохраняя причину. Остальные исключения передаёт без
 * изменений.
 */
export function mapSdkCallError(
  error: unknown,
  path: string,
  signal: AbortSignal | undefined,
  useSsl: boolean,
  maxReceiveMessageLength: number | undefined
): unknown {
  if (isCallCancellation(error, signal)) {
    return new SdkError(
      SdkErrorCode.Cancelled,
      errorMessage(error, `SDK call ${path} was cancelled`),
      {
        source: 'abort',
        path,
        cause: error
      }
    );
  }

  if (isSdkError(error)) {
    return error;
  }

  if (error instanceof ClientError) {
    return new SdkError(
      grpcErrorCodes[error.code] ?? SdkErrorCode.Unknown,
      error.message,
      {
        source: resolveClientErrorSource(
          error,
          useSsl,
          maxReceiveMessageLength
        ),
        path: error.path,
        details: error.details,
        cause: error
      }
    );
  }

  return error;
}

/**
 * Связывает ошибку с отменой только при сработавшем сигнале и совпадении причины или имени
 * AbortError.
 */
export function isCallCancellation(error: unknown, signal: AbortSignal | undefined): boolean {
  return signal?.aborted === true
    && (error === signal.reason || errorName(error) === 'AbortError');
}

/** Берёт строковое сообщение из произвольной причины отказа или использует запасной текст. */
export function errorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null) {
    return fallback;
  }

  const message = (error as Record<PropertyKey, unknown>)['message'];

  return typeof message === 'string' ? message : fallback;
}

/** Задаёт имя AbortError для распознавания отмены в обработчике ошибок вызова. */
export function createAbortError(): Error {
  const error = new Error('The operation was aborted');

  error.name = 'AbortError';

  return error;
}

/** Отделяет локальные ошибки SDK и TLS от ответов провайдера с тем же статусом gRPC. */
function resolveClientErrorSource(
  error: ClientError,
  useSsl: boolean,
  maxReceiveMessageLength: number | undefined
): SdkErrorSource {
  if (isTlsCertificateError(error, useSsl)) {
    return 'tls';
  }

  if (isLocalReceiveMessageLimitError(error, maxReceiveMessageLength)) {
    return 'sdk';
  }

  if (isLocalRequestSerializationError(error)) {
    return 'sdk';
  }

  if (isLocalResponseParsingError(error)) {
    return 'sdk';
  }

  return 'grpc';
}

/** Для статуса INTERNAL проверяет признак сбоя кодирования запроса на стороне клиента. */
function isLocalRequestSerializationError(error: ClientError): boolean {
  return error.code === Status.INTERNAL
    && error.details.startsWith(requestSerializationFailurePrefix);
}

/** Распознаёт локальный сбой декодирования по статусу и префиксу сообщения клиента. */
function isLocalResponseParsingError(error: ClientError): boolean {
  return error.code === Status.INTERNAL
    && error.details.startsWith(responseParsingFailurePrefix);
}

/**
 * Сверяет размер с лимитом канала, чтобы отличить слишком большой ответ от исчерпания квоты API.
 */
function isLocalReceiveMessageLimitError(
  error: ClientError,
  maxReceiveMessageLength: number | undefined
): boolean {
  if (
    maxReceiveMessageLength === undefined
    || error.code !== Status.RESOURCE_EXHAUSTED
  ) {
    return false;
  }

  const rawMessageMatch = receivedMessageLargerThanMaxPattern.exec(
    error.details
  );

  if (rawMessageMatch !== null) {
    const receivedMessageLength = rawMessageMatch[1];
    const configuredMessageLength = rawMessageMatch[2];

    return receivedMessageLength !== undefined
      && configuredMessageLength === String(maxReceiveMessageLength)
      && Number(receivedMessageLength) > maxReceiveMessageLength;
  }

  return error.details
    === `Received message that decompresses to a size larger than ${maxReceiveMessageLength}`;
}

/** Ищет признаки ошибки сертификата только при недоступности соединения с включённым TLS. */
function isTlsCertificateError(error: ClientError, useSsl: boolean): boolean {
  if (!useSsl || error.code !== Status.UNAVAILABLE) {
    return false;
  }

  const details = error.details.trim();
  const normalizedDetails = details.toLowerCase();

  if (
    tlsCertificateErrorCodes.includes(details)
    || standaloneTlsCertificateErrorMessages.has(normalizedDetails)
  ) {
    return true;
  }

  // Текст провайдера может упоминать сертификат; частичное совпадение считаем
  // TLS-ошибкой только внутри диагностики установления соединения.
  if (!normalizedDetails.includes(grpcConnectionErrorMarker)) {
    return false;
  }

  return tlsCertificateErrorCodes.some((code) => details.includes(code))
    || tlsCertificateErrorMessages.some((message) => normalizedDetails.includes(message));
}

/** Читает строковое имя причины отмены без привязки к конкретному классу исключений. */
function errorName(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const name = (error as Record<PropertyKey, unknown>)['name'];

  return typeof name === 'string' ? name : undefined;
}
