/**
 * Формирует ключи правил квот в формате пути gRPC для контрактов T-Invest v1.
 * Настройки квот проверяет и собирает модуль unary-limit-config.
 */

const grpcServicePathPrefix = '/tinkoff.public.invest.api.contract.v1.';

/** Принимает имя сервиса без пакета и имя метода в написании из proto-контракта. */
export function unaryMethodPath(service: string, method: string): string {
  return `${grpcServicePathPrefix}${service}/${method}`;
}
