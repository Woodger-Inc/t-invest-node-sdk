/**
 * Transport resolver сопоставляет gRPC method path с готовыми unary quotas.
 *
 * Здесь допустимы:
 * - точное сопоставление method paths;
 * - разрешение service fallback по qualified gRPC service name;
 * - выбор общего bucket для найденного правила.
 *
 * Здесь не должно быть подготовки настроек модуля, проверки квот или
 * состояния ограничителя.
 */

import type {
  TInvestUnaryLimit,
  TInvestUnaryQuota
} from '../../../application/services/unary-limiter';

type UnaryLimitRules = Readonly<Record<string, TInvestUnaryLimit>>;
type UnaryLimitBuckets = Readonly<Record<string, string>>;

/** Ищет квоту в готовых правилах. Точное совпадение пути имеет приоритет над правилом сервиса. */
export class UnaryLimitResolver {
  constructor(
    private readonly limits: UnaryLimitRules,
    private readonly buckets: UnaryLimitBuckets = {}
  ) {}

  /**
   * Выбирает квоту для RPC: сначала точное правило метода, затем fallback
   * сервиса.
   * Возвращает undefined, если подходящего правила нет.
   */
  resolve(path: string): TInvestUnaryQuota | undefined {
    const exactLimit = this.getOwnLimit(path);

    if (exactLimit !== undefined) {
      return this.createQuota(path, exactLimit);
    }

    const serviceName = this.resolveServiceName(path);

    if (serviceName === undefined) {
      return undefined;
    }

    const serviceLimit = this.getOwnLimit(serviceName);

    return serviceLimit === undefined
      ? undefined
      : this.createQuota(serviceName, serviceLimit);
  }

  /**
   * Не позволяет унаследованным свойствам объекта правил становиться источником
   * квот.
   */
  private getOwnLimit(key: string): TInvestUnaryLimit | undefined {
    return Object.hasOwn(this.limits, key) ? this.limits[key] : undefined;
  }

  /**
   * Связывает квоту с общим bucket-ом группы или отдельным bucket-ом правила.
   * Префиксы quota: и rule: разделяют эти пространства идентификаторов.
   */
  private createQuota(matchedKey: string, matchedLimit: TInvestUnaryLimit): TInvestUnaryQuota {
    const quotaBucket = this.buckets[matchedKey];

    return {
      bucket: quotaBucket === undefined
        ? `rule:${matchedKey}`
        : `quota:${quotaBucket}`,
      maxRequests: matchedLimit.maxRequests,
      windowMs: matchedLimit.windowMs
    };
  }

  /**
   * Извлекает короткое имя сервиса из gRPC path для поиска service fallback.
   * В конфигурации fallback задан коротким именем, а transport использует
   * qualified service name.
   */
  private resolveServiceName(path: string): string | undefined {
    const methodSeparator = path.lastIndexOf('/');

    if (methodSeparator < 1) {
      return undefined;
    }

    const qualifiedService = path.slice(0, methodSeparator);
    const serviceSeparator = Math.max(
      qualifiedService.lastIndexOf('.'),
      qualifiedService.lastIndexOf('/')
    );

    return qualifiedService.slice(serviceSeparator + 1);
  }
}
