import { strict as assert } from 'node:assert';
import { execFile } from 'node:child_process';
import { linkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { promisify } from 'node:util';
import { createServer } from 'nice-grpc';
import { createFs } from 'pwd-fs';
import { MarketDataResponse, MarketDataStreamServiceDefinition } from '../../../generated/marketdata';
import { replayStream } from '../../../infrastructure/stream-recording';

const temp = createFs(tmpdir()).sync;
const execute = promisify(execFile);

function stream(...args: string[]) {
  return execute(process.execPath, [join(__dirname, '../../index.js'), 'stream', ...args], {
    env: { ...process.env, T_INVEST_TOKEN: undefined, T_INVEST_ENDPOINT: undefined },
    timeout: 10_000
  });
}

describe('stream record and replay', () => {
  test('does not overwrite the configuration through another path to the same file', async () => {
    using files = temp.tempDir();
    const config = files.resolve('stream.json');
    const file = files.resolve('output.jsonl');

    files.write(config, '{}');
    linkSync(config, file);
    await assert.rejects(
      stream('record', '--config=' + config, '--file=' + file, '--overwrite'),
      { code: 2, stderr: /different files/ }
    );
    assert.equal(files.read(file), '{}');
  });

  test('records a local gRPC stream and replays it after the server stops', async () => {
    using files = temp.tempDir();
    const file = files.resolve('ticks.jsonl');
    const config = files.resolve('stream.json');
    files.writeJson(config, {
      stream: 'marketdata.marketDataServerSideStream',
      subscriptions: { lastPrices: [{ instrumentId: 'instrument-id' }] },
      runtime: { maxEvents: 2 }
    });

    const server = createServer();
    server.add(MarketDataStreamServiceDefinition, {
      async *marketDataServerSideStream() {
        yield { ping: {} };
        yield { lastPrice: { instrumentUid: 'first' } };
        yield { lastPrice: { instrumentUid: 'second' } };
      },
      marketDataStream() {
        throw new Error('Unexpected bidirectional stream');
      }
    });

    const port = await server.listen('127.0.0.1:0');
    const args = [
      'record', '--config=' + config, '--file=' + file,
      '--insecure', '--endpoint=127.0.0.1:' + port, '--token=fixture-token'
    ];

    try {
      const { stdout, stderr } = await stream(...args, '--max-events=1');

      assert.equal(stdout, '');
      assert.equal(stderr, '');
      assert.equal(files.read(file).trim().split('\n').length, 1);
      assert.match(files.read(file), /"type":"lastPrice"/);
      assert.doesNotMatch(files.read(file), /fixture-token/);
      await assert.rejects(stream(...args), { code: 1, stderr: /EEXIST/ });
      await stream(...args, '--raw', '--overwrite');
    }
    finally {
      server.forceShutdown();
    }

    const replayed = await stream('replay', '--file=' + file);
    assert.equal(replayed.stdout, files.read(file));
    assert.equal(replayed.stderr, '');
    const instruments: string[] = [];

    for await (const event of replayStream(file, { decode: MarketDataResponse.fromJSON })) {
      assert.ok(event.lastPrice);
      instruments.push(event.lastPrice.instrumentUid);
    }

    assert.deepEqual(instruments, ['first', 'second']);
  });

  test('limits offline playback and reports malformed JSON without echoing its contents', async () => {
    using files = temp.tempDir();
    const file = files.resolve('recording.jsonl');
    const line = '{"id":9007199254740993}';
    files.write(file, line + '\r\ninvalid-private-event');

    const args = ['replay', '--file=' + file];
    assert.equal((await stream(...args, '--max-events=1')).stdout, line + '\n');
    await assert.rejects(stream(...args), {
      code: 1,
      stdout: line + '\n',
      stderr: `Invalid JSONL in ${file} at line 2\n`
    });
  });
});
