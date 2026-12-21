/**
 * Запись и чтение JSONL не требуют подключения к брокеру. Формат отдельных
 * событий задаёт вызывающий код, а файловые операции выполняет pwd-fs.
 */

type StreamFileOptions = {
  /** Завершить чтение источника после указанного числа событий. */
  maxEvents?: number;
  /** Для отмены ожидающего RPC передайте тот же сигнал в метод SDK. */
  signal?: AbortSignal;
};

export type RecordStreamOptions = StreamFileOptions & {
  /** Заменить файл атомарно после успешного завершения. По умолчанию создаётся новый файл. */
  overwrite?: boolean;
};

export type ReplayStreamOptions<T = unknown> = StreamFileOptions & {
  /** Преобразовать JSON в объект приложения, например через MarketDataResponse.fromJSON. */
  decode?: (value: unknown) => T;
};

/** Записывает по одному объекту JSON на строку и возвращает число записанных событий. */
export async function recordStream(
  file: string,
  events: AsyncIterable<unknown>,
  options: RecordStreamOptions = {}
): Promise<number> {
  const { maxEvents, signal } = options;

  validateLimit(maxEvents);

  let count = 0;

  async function* lines() {
    for await (const event of events) {
      signal?.throwIfAborted();
      const json = JSON.stringify(event);

      if (json === undefined) {
        throw new TypeError(`Cannot serialize event ${count + 1} as JSON`);
      }

      yield json + '\n';
      count++;

      if (count === maxEvents) {
        break;
      }
    }
  }

  await writeStreamLines(file, lines(), options);

  return count;
}

/** CLI уже формирует строки с переводом строки. Не сериализуем их повторно. */
export async function writeStreamLines(
  file: string,
  lines: AsyncIterable<string>,
  { overwrite, signal }: Pick<RecordStreamOptions, 'overwrite' | 'signal'>
): Promise<void> {
  signal?.throwIfAborted();
  const files = await recordingFiles();

  await files.write(file, lines, {
    parents: true,
    mode: 0o600,
    ...(overwrite ? { atomic: true } : { flag: 'wx' }),
    ...(signal && { signal })
  });
}

/** Воспроизводит события по порядку, без подключения к API и задержек между событиями. */
export function replayStream<T>(
  file: string,
  options: ReplayStreamOptions<T> & { decode: (value: unknown) => T }
): AsyncIterable<T>;
export function replayStream(file: string, options?: ReplayStreamOptions): AsyncIterable<unknown>;
export async function* replayStream(
  file: string,
  options: ReplayStreamOptions = {}
): AsyncIterable<unknown> {
  for await (const { value } of readStreamRecords(file, options)) {
    yield options.decode ? options.decode(value) : value;
  }
}

/** SDK получает разобранное значение, а CLI может вывести исходную строку без потери точности. */
export async function* readStreamRecords(
  file: string,
  { signal, maxEvents }: StreamFileOptions
): AsyncIterable<{ line: string; value: unknown }> {
  validateLimit(maxEvents);
  signal?.throwIfAborted();
  const files = await recordingFiles();
  let lineNumber = 0;

  for await (const line of files.readLines(file, signal && { signal })) {
    lineNumber++;
    let value: unknown;

    try {
      value = JSON.parse(line);
    }
    catch (error) {
      throw new SyntaxError(`Invalid JSONL in ${file} at line ${lineNumber}`, { cause: error });
    }

    yield { line, value };

    if (lineNumber === maxEvents) {
      break;
    }
  }
}

function validateLimit(limit: number | undefined): void {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new RangeError('maxEvents must be a positive safe integer');
  }
}

/** Фиксируем рабочий каталог до асинхронной загрузки файлового адаптера. */
async function recordingFiles() {
  const cwd = process.cwd();
  const { createFs } = await import('pwd-fs');

  return createFs(cwd);
}
