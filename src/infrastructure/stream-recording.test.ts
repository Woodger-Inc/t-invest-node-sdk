import { strict as assert } from 'node:assert';
import { tmpdir } from 'node:os';
import { describe, test } from 'node:test';
import { createFs } from 'pwd-fs';
import { MarketDataResponse } from '../generated/marketdata';
import { recordStream, replayStream } from './stream-recording';

const temp = createFs(tmpdir()).sync;

async function collect<T>(source: AsyncIterable<T>): Promise<T[]> {
  const result: T[] = [];

  for await (const event of source) {
    result.push(event);
  }

  return result;
}

describe('stream recordings', () => {
  test('records a bounded prefix, closes the source and decodes SDK messages offline', async () => {
    using files = temp.tempDir();
    const file = files.resolve('nested/ticks.jsonl');
    const time = new Date('2026-12-20T09:30:00Z');
    let closed = false;

    async function* ticks() {
      try {
        yield MarketDataResponse.fromPartial({ lastPrice: { instrumentUid: 'first', time } });
        yield MarketDataResponse.fromPartial({ lastPrice: { instrumentUid: 'second', time } });
        assert.fail('The recorder requested an extra event');
      }
      finally {
        closed = true;
      }
    }

    assert.equal(await recordStream(file, ticks(), { maxEvents: 2 }), 2);
    assert.equal(closed, true);
    const events = await collect(replayStream(file, { decode: MarketDataResponse.fromJSON }));

    assert.deepEqual(events.map(event => event.lastPrice?.instrumentUid), ['first', 'second']);
    assert.deepEqual(events[0]?.lastPrice?.time, time);
  });

  test('protects existing files and replaces them only on successful completion', async () => {
    using files = temp.tempDir();
    const file = files.resolve('events.jsonl');
    const original = '{"original":true}\n';
    files.write(file, original);

    async function* events(fail: boolean) {
      yield { text: 'a\nb' };

      if (fail) {
        throw new Error('source failed');
      }
    }

    await assert.rejects(recordStream(file, events(false)), { code: 'EEXIST' });
    assert.equal(files.read(file), original);
    await assert.rejects(recordStream(file, events(true), { overwrite: true }), /source failed/);
    assert.equal(files.read(file), original);
    assert.deepEqual(files.readdir(), ['events.jsonl']);
    assert.equal(await recordStream(file, events(false), { overwrite: true }), 1);
    assert.equal(files.read(file), '{"text":"a\\nb"}\n');
  });

  test('aborting an atomic recording closes the source and keeps the old file', async () => {
    using files = temp.tempDir();
    const file = files.resolve('events.jsonl');
    const controller = new AbortController();
    let closed = false;

    async function* events() {
      try {
        yield { tick: 1 };
        controller.abort();
        yield { tick: 2 };
      }
      finally {
        closed = true;
      }
    }

    files.write(file, '{}\n');
    await assert.rejects(
      recordStream(file, events(), { overwrite: true, signal: controller.signal }),
      { name: 'AbortError' }
    );
    assert.equal(closed, true);
    assert.equal(files.read(file), '{}\n');
    assert.deepEqual(files.readdir(), ['events.jsonl']);
  });

  test('stops reading at the requested limit and reports the first malformed line', async () => {
    using files = temp.tempDir();
    const file = files.resolve('events.jsonl');
    files.write(file, '{"value":1}\r\n{"value":2}\r\ninvalid');

    assert.deepEqual(await collect(replayStream(file, { maxEvents: 2 })), [
      { value: 1 }, { value: 2 }
    ]);
    await assert.rejects(collect(replayStream(file)), /Invalid JSONL .* at line 3/);
    await assert.rejects(collect(replayStream(file, { maxEvents: 0 })), RangeError);
    await assert.rejects(
      collect(replayStream(file, { signal: AbortSignal.abort() })),
      { name: 'AbortError' }
    );
  });
});
