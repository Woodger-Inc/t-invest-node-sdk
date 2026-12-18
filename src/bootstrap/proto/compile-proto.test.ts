import { strict as assert } from 'node:assert';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, test } from 'node:test';
import { collectProtoFiles, loadProtoGenerationPaths } from './compile-proto';

describe('loadProtoGenerationPaths', () => {
  test('resolves configured paths from the project root', () => {
    const projectRoot = createProjectFixture({
      local: {
        rawContractsPath: 'vendor/proto',
        generatedPath: 'generated/contracts'
      }
    });

    try {
      assert.deepEqual(loadProtoGenerationPaths(projectRoot), {
        contractsDir: path.join(projectRoot, 'vendor', 'proto'),
        generatedDir: path.join(projectRoot, 'generated', 'contracts')
      });
    }
    finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  test('rejects missing generation path fields', () => {
    const projectRoot = createProjectFixture({
      local: {
        rawContractsPath: 'contracts'
      }
    });

    try {
      assert.throws(
        () => loadProtoGenerationPaths(projectRoot),
        /local\.generatedPath/
      );
    }
    finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  test('reports invalid manifest JSON', () => {
    const projectRoot = createProjectFixture('{');

    try {
      assert.throws(
        () => loadProtoGenerationPaths(projectRoot),
        /Invalid JSON in proto upstream manifest/
      );
    }
    finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });

  test('distinguishes a missing manifest from invalid JSON', () => {
    const projectRoot = mkdtempSync(path.join(tmpdir(), 't-invest-node-sdk-'));

    try {
      assert.throws(
        () => loadProtoGenerationPaths(projectRoot),
        /Unable to read proto upstream manifest/
      );
    }
    finally {
      rmSync(projectRoot, { recursive: true, force: true });
    }
  });
});

describe('collectProtoFiles', () => {
  test('sorts names at each level and keeps only .proto entries', () => {
    const root = createProjectFixture({});
    const contracts = path.join(root, 'contracts');

    try {
      mkdirSync(path.join(contracts, 'a'));
      mkdirSync(path.join(contracts, 'empty.proto'));

      for (const name of ['a.proto', 'a/z.proto', 'a/b.proto', 'a/note.txt', '.hidden.proto']) {
        writeFileSync(path.join(contracts, name), '');
      }

      assert.deepEqual(collectProtoFiles(contracts), [
        path.join(contracts, '.hidden.proto'),
        path.join(contracts, 'a', 'b.proto'),
        path.join(contracts, 'a', 'z.proto'),
        path.join(contracts, 'a.proto')
      ]);
    }
    finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('preserves the configured root path without following nested directory links', () => {
    const root = createProjectFixture({});
    const contracts = path.join(root, 'contracts');
    const alias = path.join(root, 'alias');

    try {
      writeFileSync(path.join(contracts, 'common.proto'), '');
      symlinkSync(contracts, alias, 'junction');
      symlinkSync(contracts, path.join(contracts, 'loop'), 'junction');

      assert.deepEqual(collectProtoFiles(alias), [path.join(alias, 'common.proto')]);
    }
    finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

function createProjectFixture(manifest: unknown): string {
  const projectRoot = mkdtempSync(path.join(tmpdir(), 't-invest-node-sdk-'));
  const contractsDir = path.join(projectRoot, 'contracts');

  mkdirSync(contractsDir);
  writeFileSync(
    path.join(contractsDir, 'upstream.json'),
    typeof manifest === 'string' ? manifest : JSON.stringify(manifest)
  );

  return projectRoot;
}
