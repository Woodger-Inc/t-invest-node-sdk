/**
 * Модуль CLI domains задает публичную доменную структуру командной строки.
 *
 * Здесь допустимы:
 * - описание публичных CLI domains;
 * - описание preferred command paths и compatibility aliases;
 * - helpers для domain-level help и registry aliases.
 *
 * Здесь не должно быть исполнения команд, SDK wiring или command-specific
 * parsing.
 */

/** Имена публичных доменов CLI, выведенные из каталога cliDomains. */
export type CliDomainName = keyof typeof cliDomains;

/** Непустой путь CLI-команды или её псевдонима из отдельных слов. */
export type CliCommandPath = readonly [string, ...string[]];

type CliPathAliasDefinition = {
  preferred: CliCommandPath;
  aliases: readonly CliCommandPath[];
};

type CommandPathName<TPath extends readonly string[]> = TPath extends readonly [
  infer THead extends string,
  ...infer TTail extends string[]
] ? TTail extends [] ? THead
  : `${THead} ${CommandPathName<TTail>}`
  : never;

type CliPreferredPath = typeof cliPathAliases[number]['preferred'];

/** Канонические имена команд, выведенные из preferred CLI paths. */
export type CliCommandName =
  | CommandPathName<CliPreferredPath>
  | 'stream run'
  | 'stream record'
  | 'stream replay'
  | 'mcp serve'
  | 'help'
  | 'version';

export const cliDomains = {
  account: {
    description: 'Accounts, user info, tariff and limits'
  },
  instrument: {
    description:
      'Shares, bonds, ETFs, currencies, futures, options and dictionaries'
  },
  market: {
    description: 'Historical and live market data'
  },
  order: {
    description: 'Real account orders'
  },
  'stop-order': {
    description: 'Real account stop orders'
  },
  operation: {
    description: 'Operations and broker reports'
  },
  sandbox: {
    description: 'Sandbox accounts, orders and portfolio'
  },
  stream: {
    description: 'Streaming API runners'
  },
  mcp: {
    description: 'Model Context Protocol'
  },
  dev: {
    description: 'Developer tools'
  }
} as const;

const publicDomainByLegacyHead = {
  users: 'account',
  instruments: 'instrument',
  marketdata: 'market',
  orders: 'order',
  stoporders: 'stop-order',
  operations: 'operation'
} as const satisfies Record<string, CliDomainName>;

const cliPathAliases = [
  {
    preferred: ['account', 'list'],
    aliases: [
      ['account', 'get-accounts'],
      ['users', 'get-accounts']
    ]
  },
  {
    preferred: ['account', 'info'],
    aliases: [
      ['account', 'get-info'],
      ['users', 'get-info']
    ]
  },
  {
    preferred: ['account', 'margin'],
    aliases: [
      ['account', 'get-margin-attributes'],
      ['users', 'get-margin-attributes']
    ]
  },
  {
    preferred: ['account', 'tariff'],
    aliases: [
      ['account', 'get-user-tariff'],
      ['users', 'get-user-tariff']
    ]
  },
  {
    preferred: ['instrument', 'search'],
    aliases: [
      ['instrument', 'find-instrument'],
      ['instruments', 'find-instrument']
    ]
  },
  {
    preferred: ['instrument', 'show'],
    aliases: [
      ['instrument', 'get-instrument-by'],
      ['instruments', 'get-instrument-by']
    ]
  },
  {
    preferred: ['instrument', 'dividends'],
    aliases: [
      ['instrument', 'get-dividends'],
      ['instruments', 'get-dividends']
    ]
  },
  {
    preferred: ['instrument', 'schedules'],
    aliases: [
      ['instrument', 'trading-schedules'],
      ['instruments', 'trading-schedules']
    ]
  },
  {
    preferred: ['instrument', 'favorite', 'list'],
    aliases: [
      ['instrument', 'get-favorites'],
      ['instruments', 'get-favorites']
    ]
  },
  {
    preferred: ['instrument', 'favorite', 'edit'],
    aliases: [
      ['instrument', 'edit-favorites'],
      ['instruments', 'edit-favorites']
    ]
  },
  {
    preferred: ['instrument', 'share', 'list'],
    aliases: [
      ['instrument', 'shares'],
      ['instruments', 'shares']
    ]
  },
  {
    preferred: ['instrument', 'share', 'show'],
    aliases: [
      ['instrument', 'share-by'],
      ['instruments', 'share-by']
    ]
  },
  {
    preferred: ['instrument', 'bond', 'list'],
    aliases: [
      ['instrument', 'bonds'],
      ['instruments', 'bonds']
    ]
  },
  {
    preferred: ['instrument', 'bond', 'show'],
    aliases: [
      ['instrument', 'bond-by'],
      ['instruments', 'bond-by']
    ]
  },
  {
    preferred: ['instrument', 'bond', 'coupons'],
    aliases: [
      ['instrument', 'get-bond-coupons'],
      ['instruments', 'get-bond-coupons']
    ]
  },
  {
    preferred: ['instrument', 'bond', 'accrued'],
    aliases: [
      ['instrument', 'get-accrued-interests'],
      ['instruments', 'get-accrued-interests']
    ]
  },
  {
    preferred: ['instrument', 'etf', 'list'],
    aliases: [
      ['instrument', 'etfs'],
      ['instruments', 'etfs']
    ]
  },
  {
    preferred: ['instrument', 'etf', 'show'],
    aliases: [
      ['instrument', 'etf-by'],
      ['instruments', 'etf-by']
    ]
  },
  {
    preferred: ['instrument', 'currency', 'list'],
    aliases: [
      ['instrument', 'currencies'],
      ['instruments', 'currencies']
    ]
  },
  {
    preferred: ['instrument', 'currency', 'show'],
    aliases: [
      ['instrument', 'currency-by'],
      ['instruments', 'currency-by']
    ]
  },
  {
    preferred: ['instrument', 'future', 'list'],
    aliases: [
      ['instrument', 'futures'],
      ['instruments', 'futures']
    ]
  },
  {
    preferred: ['instrument', 'future', 'show'],
    aliases: [
      ['instrument', 'future-by'],
      ['instruments', 'future-by']
    ]
  },
  {
    preferred: ['instrument', 'future', 'margin'],
    aliases: [
      ['instrument', 'get-futures-margin'],
      ['instruments', 'get-futures-margin']
    ]
  },
  {
    preferred: ['instrument', 'option', 'list'],
    aliases: [
      ['instrument', 'options-by'],
      ['instruments', 'options-by']
    ]
  },
  {
    preferred: ['instrument', 'option', 'show'],
    aliases: [
      ['instrument', 'option-by'],
      ['instruments', 'option-by']
    ]
  },
  {
    preferred: ['instrument', 'asset', 'list'],
    aliases: [
      ['instrument', 'get-assets'],
      ['instruments', 'get-assets']
    ]
  },
  {
    preferred: ['instrument', 'asset', 'show'],
    aliases: [
      ['instrument', 'get-asset-by'],
      ['instruments', 'get-asset-by']
    ]
  },
  {
    preferred: ['instrument', 'brand', 'list'],
    aliases: [
      ['instrument', 'get-brands'],
      ['instruments', 'get-brands']
    ]
  },
  {
    preferred: ['instrument', 'brand', 'show'],
    aliases: [
      ['instrument', 'get-brand-by'],
      ['instruments', 'get-brand-by']
    ]
  },
  {
    preferred: ['instrument', 'country', 'list'],
    aliases: [
      ['instrument', 'get-countries'],
      ['instruments', 'get-countries']
    ]
  },
  {
    preferred: ['market', 'candles'],
    aliases: [
      ['market', 'get-candles'],
      ['marketdata', 'get-candles']
    ]
  },
  {
    preferred: ['market', 'close-prices'],
    aliases: [
      ['market', 'get-close-prices'],
      ['marketdata', 'get-close-prices']
    ]
  },
  {
    preferred: ['market', 'last-prices'],
    aliases: [
      ['market', 'get-last-prices'],
      ['marketdata', 'get-last-prices']
    ]
  },
  {
    preferred: ['market', 'trades'],
    aliases: [
      ['market', 'get-last-trades'],
      ['marketdata', 'get-last-trades']
    ]
  },
  {
    preferred: ['market', 'order-book'],
    aliases: [
      ['market', 'get-order-book'],
      ['marketdata', 'get-order-book']
    ]
  },
  {
    preferred: ['market', 'status'],
    aliases: [
      ['market', 'get-trading-status'],
      ['marketdata', 'get-trading-status']
    ]
  },
  {
    preferred: ['market', 'statuses'],
    aliases: [
      ['market', 'get-trading-statuses'],
      ['marketdata', 'get-trading-statuses']
    ]
  },
  {
    preferred: ['order', 'list'],
    aliases: [
      ['order', 'get-orders'],
      ['orders', 'get-orders']
    ]
  },
  {
    preferred: ['order', 'show'],
    aliases: [
      ['order', 'get-order-state'],
      ['orders', 'get-order-state']
    ]
  },
  {
    preferred: ['order', 'place'],
    aliases: [
      ['order', 'post-order'],
      ['orders', 'post-order']
    ]
  },
  {
    preferred: ['order', 'cancel'],
    aliases: [
      ['order', 'cancel-order'],
      ['orders', 'cancel-order']
    ]
  },
  {
    preferred: ['order', 'replace'],
    aliases: [
      ['order', 'replace-order'],
      ['orders', 'replace-order']
    ]
  },
  {
    preferred: ['stop-order', 'list'],
    aliases: [
      ['stop-order', 'get-stop-orders'],
      ['stoporders', 'get-stop-orders']
    ]
  },
  {
    preferred: ['stop-order', 'place'],
    aliases: [
      ['stop-order', 'post-stop-order'],
      ['stoporders', 'post-stop-order']
    ]
  },
  {
    preferred: ['stop-order', 'cancel'],
    aliases: [
      ['stop-order', 'cancel-stop-order'],
      ['stoporders', 'cancel-stop-order']
    ]
  },
  {
    preferred: ['operation', 'list'],
    aliases: [
      ['operation', 'get-operations'],
      ['operations', 'get-operations']
    ]
  },
  {
    preferred: ['operation', 'page'],
    aliases: [
      ['operation', 'get-operations-by-cursor'],
      ['operations', 'get-operations-by-cursor']
    ]
  },
  {
    preferred: ['operation', 'broker-report'],
    aliases: [
      ['operation', 'get-broker-report'],
      ['operations', 'get-broker-report']
    ]
  },
  {
    preferred: ['operation', 'foreign-dividends-report'],
    aliases: [
      ['operation', 'get-dividends-foreign-issuer'],
      ['operations', 'get-dividends-foreign-issuer']
    ]
  },
  {
    preferred: ['operation', 'portfolio'],
    aliases: [
      ['operation', 'get-portfolio'],
      ['operations', 'get-portfolio']
    ]
  },
  {
    preferred: ['operation', 'positions'],
    aliases: [
      ['operation', 'get-positions'],
      ['operations', 'get-positions']
    ]
  },
  {
    preferred: ['operation', 'withdraw-limits'],
    aliases: [
      ['operation', 'get-withdraw-limits'],
      ['operations', 'get-withdraw-limits']
    ]
  },
  {
    preferred: ['sandbox', 'account', 'list'],
    aliases: [
      ['sandbox', 'get-sandbox-accounts']
    ]
  },
  {
    preferred: ['sandbox', 'account', 'open'],
    aliases: [
      ['sandbox', 'open-sandbox-account']
    ]
  },
  {
    preferred: ['sandbox', 'account', 'close'],
    aliases: [
      ['sandbox', 'close-sandbox-account']
    ]
  },
  {
    preferred: ['sandbox', 'order', 'list'],
    aliases: [
      ['sandbox', 'get-sandbox-orders']
    ]
  },
  {
    preferred: ['sandbox', 'order', 'show'],
    aliases: [
      ['sandbox', 'get-sandbox-order-state']
    ]
  },
  {
    preferred: ['sandbox', 'order', 'place'],
    aliases: [
      ['sandbox', 'post-sandbox-order']
    ]
  },
  {
    preferred: ['sandbox', 'order', 'replace'],
    aliases: [
      ['sandbox', 'replace-sandbox-order']
    ]
  },
  {
    preferred: ['sandbox', 'order', 'cancel'],
    aliases: [
      ['sandbox', 'cancel-sandbox-order']
    ]
  },
  {
    preferred: ['sandbox', 'position', 'list'],
    aliases: [
      ['sandbox', 'get-sandbox-positions']
    ]
  },
  {
    preferred: ['sandbox', 'operation', 'list'],
    aliases: [
      ['sandbox', 'get-sandbox-operations']
    ]
  },
  {
    preferred: ['sandbox', 'operation', 'page'],
    aliases: [
      ['sandbox', 'get-sandbox-operations-by-cursor']
    ]
  },
  {
    preferred: ['sandbox', 'portfolio'],
    aliases: [
      ['sandbox', 'get-sandbox-portfolio']
    ]
  },
  {
    preferred: ['sandbox', 'withdraw-limits'],
    aliases: [
      ['sandbox', 'get-sandbox-withdraw-limits']
    ]
  },
  {
    preferred: ['sandbox', 'pay-in'],
    aliases: [
      ['sandbox', 'sandbox-pay-in']
    ]
  },
  {
    preferred: ['dev', 'compile-proto'],
    aliases: [
      ['compile-proto']
    ]
  }
] as const satisfies readonly CliPathAliasDefinition[];

const preferredPathByAliasName = createPreferredPathByAliasName(cliPathAliases);
const aliasPathsByPreferredName = createAliasPathsByPreferredName(
  cliPathAliases
);
const explicitAliasDomains = createExplicitAliasDomains(cliPathAliases);

export const cliDomainNames = Object.keys(cliDomains) as CliDomainName[];

/** Принимает только собственные ключи каталога доменов CLI. */
export function isCliDomainName(value: unknown): value is CliDomainName {
  return typeof value === 'string' && Object.hasOwn(cliDomains, value);
}

/** Соединяет слова пути одним пробелом для поиска в каталоге команд и справке. */
export function commandPathToName(path: readonly string[]): string {
  return path.join(' ');
}

/** Разбирает имя из каталога без обработки кавычек. Пустое первое слово считается ошибкой. */
export function commandNameToPath(name: string): CliCommandPath {
  const [head, ...tail] = name.split(' ');

  if (head === undefined || head === '') {
    throw new Error('Expected command name');
  }

  return [head, ...tail];
}

/**
 * Сначала ищет полный псевдоним. Для доменов с явным списком сохраняет незнакомый путь для
 * диагностики.
 */
export function canonicalizeCommandPath(path: CliCommandPath): CliCommandPath {
  const preferredPath = preferredPathByAliasName.get(commandPathToName(path));

  if (preferredPath !== undefined) {
    return preferredPath;
  }

  const publicPath = publicDomainPath(path);

  if (commandPathToName(publicPath) === commandPathToName(path)) {
    return publicPath;
  }

  const [domain] = publicPath;

  return isCliDomainName(domain) && explicitAliasDomains.has(domain)
    ? path
    : publicPath;
}

/** Приводит имя из справки к основному пути команды с учётом псевдонимов. */
export function canonicalizeCommandName(name: string): string {
  return commandPathToName(canonicalizeCommandPath(commandNameToPath(name)));
}

/** Первым возвращает основной путь, затем допустимые псевдонимы без повторов. */
export function commandPathAliases(path: CliCommandPath): CliCommandPath[] {
  const canonicalPath = canonicalizeCommandPath(path);
  const aliasPaths = aliasPathsByPreferredName.get(
    commandPathToName(canonicalPath)
  );

  if (aliasPaths !== undefined) {
    return uniqueCommandPaths([canonicalPath, ...aliasPaths]);
  }

  return uniqueCommandPaths([canonicalPath, legacyCommandPath(canonicalPath)]);
}

/** Распознаёт домен по первому слову основного имени. У одиночных служебных команд домена нет. */
export function commandDomainName(commandName: string): CliDomainName | undefined {
  const [domain] = commandName.split(' ');

  return isCliDomainName(domain) ? domain : undefined;
}

/** Для справки домена убирает его имя и сохраняет все слова вложенной команды. */
export function commandActionName(commandName: string): string {
  return commandName.split(' ').slice(1).join(' ');
}

/** Разрешает замену первого слова только для явно перечисленных прежних имён доменов. */
function isLegacyPathHead(value: string): value is keyof typeof publicDomainByLegacyHead {
  return Object.hasOwn(publicDomainByLegacyHead, value);
}

/** Связывает каждое допустимое написание команды с основным путём, включая сам основной путь. */
function createPreferredPathByAliasName(
  pathAliases: readonly CliPathAliasDefinition[]
): Map<string, CliCommandPath> {
  const result = new Map<string, CliCommandPath>();

  for (const { preferred, aliases } of pathAliases) {
    result.set(commandPathToName(preferred), preferred);

    for (const alias of aliases) {
      result.set(commandPathToName(alias), preferred);
    }
  }

  return result;
}

/** Индексирует псевдонимы для регистрации команд, сохраняя порядок в каталоге. */
function createAliasPathsByPreferredName(
  pathAliases: readonly CliPathAliasDefinition[]
): Map<string, readonly CliCommandPath[]> {
  const result = new Map<string, readonly CliCommandPath[]>();

  for (const { preferred, aliases } of pathAliases) {
    result.set(commandPathToName(preferred), aliases);
  }

  return result;
}

/** Отмечает домены, где допустимые варианты пути задаются отдельно для каждой команды. */
function createExplicitAliasDomains(
  pathAliases: readonly CliPathAliasDefinition[]
): ReadonlySet<CliDomainName> {
  const result = new Set<CliDomainName>();

  for (const { preferred } of pathAliases) {
    const [domain] = preferred;

    if (isCliDomainName(domain)) {
      result.add(domain);
    }
  }

  return result;
}

/** Меняет прежнее имя домена, сохраняя остальные слова пути без преобразований. */
function publicDomainPath(path: CliCommandPath): CliCommandPath {
  const [head, ...tail] = path;

  const domain = isLegacyPathHead(head)
    ? publicDomainByLegacyHead[head]
    : undefined;

  if (domain === undefined) {
    return path;
  }

  return [domain, ...tail];
}

/** Восстанавливает совместимый путь только для доменов с прежним именем. */
function legacyCommandPath(path: CliCommandPath): CliCommandPath | undefined {
  const [head, ...tail] = path;

  if (!isCliDomainName(head)) {
    return undefined;
  }

  const legacyHead = legacyHeadForDomain(head);

  return legacyHead === undefined ? undefined : [legacyHead, ...tail];
}

/** Находит первое прежнее имя домена в порядке объявления таблицы совместимости. */
function legacyHeadForDomain(domain: CliDomainName): string | undefined {
  for (
    const [legacyHead, publicDomain] of Object.entries(publicDomainByLegacyHead)
  ) {
    if (publicDomain === domain) {
      return legacyHead;
    }
  }

  return undefined;
}

/** Пропускает отсутствующие пути и сохраняет первое вхождение каждого имени. */
function uniqueCommandPaths(paths: readonly (CliCommandPath | undefined)[]): CliCommandPath[] {
  const names = new Set<string>();
  const result: CliCommandPath[] = [];

  for (const path of paths) {
    if (path === undefined) {
      continue;
    }

    const name = commandPathToName(path);

    if (names.has(name)) {
      continue;
    }

    names.add(name);
    result.push(path);
  }

  return result;
}
