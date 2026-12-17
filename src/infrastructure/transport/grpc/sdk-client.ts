/**
 * Модуль gRPC client adapter создает generated service client.
 *
 * Здесь допустимы:
 * - подключение shared metadata;
 * - wiring middleware к nice-grpc client factory;
 * - возврат typed generated client facade;
 *
 * Здесь не должно быть управления жизненным циклом SDK или преобразования
 * API-запросов.
 */

import type {
  CallOptions,
  Channel,
  ClientMiddlewareCall,
  CompatServiceDefinition
} from 'nice-grpc';
import type { TInvestUnaryLimiter } from '../../../application/services/unary-limiter';
import { createClientFactory, Metadata } from 'nice-grpc';
import {
  createSdkMiddleware,
  type SdkCallErrorClassificationOptions,
  type SdkCallLifecycle
} from './sdk-middleware';
import type { UnaryLimitResolver } from './unary-limit-resolver';

/** Подключает к общему каналу клиент сервиса с проверкой квот и метаданными экземпляра SDK. */
export function createSdkClient<Service extends CompatServiceDefinition>(
  serviceDefinition: Service,
  channel: Channel,
  metadata: Metadata,
  unaryLimiter: TInvestUnaryLimiter | undefined,
  unaryLimitResolver: UnaryLimitResolver,
  lifecycle: SdkCallLifecycle,
  errorClassification: SdkCallErrorClassificationOptions
) {
  return createClientFactory()
    .use(createSdkMiddleware(
      unaryLimiter,
      unaryLimitResolver,
      lifecycle,
      errorClassification
    ))
    .use(createSdkMetadataMiddleware(metadata))
    .create(serviceDefinition, channel);
}

/** Закрепляет общие заголовки экземпляра за всеми вызовами клиента. */
function createSdkMetadataMiddleware(metadata: Metadata) {
  // Для каждого RPC копируем заголовки вызова. При совпадении ключей приоритет у SDK.
  return async function* <Request, Response>(
    call: ClientMiddlewareCall<Request, Response>,
    options: CallOptions
  ) {
    const callMetadata = new Metadata(options.metadata);

    for (const [key, values] of metadata) {
      callMetadata.set(key, values);
    }

    return yield* call.next(call.request, {
      ...options,
      metadata: callMetadata
    });
  };
}
