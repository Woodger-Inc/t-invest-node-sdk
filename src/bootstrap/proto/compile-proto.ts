/**
 * Модуль proto compiler запускает генерацию TypeScript contracts из локальных
 * proto-файлов.
 *
 * Здесь допустимы:
 * - чтение локальных generation paths из proto upstream manifest;
 * - поиск vendored proto-файлов в contracts directory;
 * - вызов закреплённого локального `protoc` с текущими ts-proto options;
 * - проверка обязательных tool/runtime prerequisites перед генерацией;
 *
 * Здесь не должно быть post-processing generated sources или SDK runtime
 * wiring.
 */

import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createFs } from 'pwd-fs';

type ProtoGenerationPaths = {
  contractsDir: string;
  generatedDir: string;
};

const project = createFs().sync;
const modules = project.at('node_modules');
const compilerLauncherPath = modules.resolve('protoc/protoc.cjs');
const pluginExecutable = process.platform === 'win32'
  ? 'protoc-gen-ts_proto.cmd'
  : 'protoc-gen-ts_proto';
const pluginPath = modules.at('.bin').resolve(pluginExecutable);

/** Перезаписывает TypeScript-контракты локальным protoc. Пустой набор .proto считается ошибкой. */
export function compileProtoContracts(): void {
  const paths = loadProtoGenerationPaths();

  assertProtoCompilerReady(paths.contractsDir);

  const protoFiles = collectProtoFiles(paths.contractsDir);

  if (!protoFiles.length) {
    throw new Error(`No proto files found in ${paths.contractsDir}`);
  }

  runProtoCompiler(protoFiles, paths);
}

/** Читает contracts/upstream.json и разрешает оба пути относительно корня проекта. */
export function loadProtoGenerationPaths(projectRoot: string = project.pwd): ProtoGenerationPaths {
  const root = project.at(projectRoot);
  const manifestPath = root.resolve('contracts/upstream.json');
  let manifest: unknown;

  try {
    manifest = root.readJson(manifestPath);
  }
  catch (error) {
    const message = error instanceof SyntaxError
      ? 'Invalid JSON in proto upstream manifest'
      : 'Unable to read proto upstream manifest';

    throw new Error(`${message} at ${manifestPath}`, { cause: error });
  }

  if (!isRecord(manifest) || !isRecord(manifest['local'])) {
    throw new Error(
      `Expected 'local' object in proto upstream manifest at ${manifestPath}`
    );
  }

  return {
    contractsDir: root.resolve(
      requireManifestPath(manifest['local'], 'rawContractsPath', manifestPath)
    ),
    generatedDir: root.resolve(
      requireManifestPath(manifest['local'], 'generatedPath', manifestPath)
    )
  };
}

/** Корень может быть ссылкой. Внутри дерева сохраняем ссылки и не заходим по ним в каталоги. */
export function collectProtoFiles(dir: string): string[] {
  const contracts = project.at(dir);
  const source = project.at(contracts.realpath('.'));
  const files: string[] = [];

  for (const entry of source.walk('.', { symlinks: 'preserve' })) {
    if (!entry.isDirectory() && entry.name.endsWith('.proto')) {
      files.push(entry.path);
    }
  }

  return files.sort(compareProtoPaths).map(file => contracts.resolve(file));
}

/** Сравниваем имена по уровням, чтобы a/x.proto шёл перед a.proto на любой платформе. */
function compareProtoPaths(left: string, right: string): number {
  const leftParts = left.split(path.sep);
  const rightParts = right.split(path.sep);

  for (const [index, part] of leftParts.entries()) {
    const other = rightParts[index];

    if (part !== other) {
      return other === undefined || part > other ? 1 : -1;
    }
  }

  return leftParts.length - rightParts.length;
}

/** Сохраняет сообщение CLI для недоступного пути и исходную ошибку файловой системы. */
function assertPathAvailable(file: string, description: string): void {
  try {
    project.access(file);
  }
  catch (error) {
    throw new Error(`Missing ${description} at ${file}`, { cause: error });
  }
}

/** Проверяет наличие контрактов и плагина, затем пробным запуском проверяет локальный protoc. */
function assertProtoCompilerReady(contractsDir: string): void {
  assertPathAvailable(contractsDir, 'contracts directory');
  assertPathAvailable(compilerLauncherPath, 'local protoc compiler');
  assertPathAvailable(pluginPath, 'ts-proto plugin');

  // npm-пакет предоставляет Node.js launcher над локальным native binary;
  // process.execPath позволяет не искать compiler через shell или системный
  // PATH.
  execFileSync(process.execPath, [compilerLauncherPath, '--version'], {
    cwd: project.pwd,
    stdio: ['ignore', 'ignore', 'inherit']
  });
}

/** Запускает ts-proto синхронно и передаёт диагностику компилятора в терминал. */
function runProtoCompiler(protoFiles: readonly string[], paths: ProtoGenerationPaths): void {
  execFileSync(process.execPath, [
    compilerLauncherPath,
    `--plugin=protoc-gen-ts_proto=${pluginPath}`,
    `--proto_path=${paths.contractsDir}`,
    `--ts_proto_out=${paths.generatedDir}`,
    '--ts_proto_opt=outputServices=nice-grpc,outputServices=generic-definitions,useExactTypes=false',
    '--ts_proto_opt=env=node',
    '--ts_proto_opt=esModuleInterop=true',
    // Сохраняем объектный JSON публичного Timestamp при обновлении ts-proto.
    '--ts_proto_opt=useJsonTimestamp=raw',
    ...protoFiles
  ], {
    cwd: project.pwd,
    stdio: 'inherit'
  });
}

/** Отбрасывает внешние пробелы и отклоняет пустой путь до его разрешения относительно корня. */
function requireManifestPath(
  local: Record<string, unknown>,
  name: 'rawContractsPath' | 'generatedPath',
  manifestPath: string
): string {
  const value = local[name];

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `Expected 'local.${name}' as non-empty string in ${manifestPath}`
    );
  }

  return value.trim();
}

/** Допускает к чтению именованных полей манифеста только объекты JSON, исключая массивы. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
