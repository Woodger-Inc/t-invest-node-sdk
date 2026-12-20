/** Воспроизводит локальную запись JSONL через icore без токена и подключения к API. */
import { readStreamRecords } from '../../../infrastructure/stream-recording';
import { positiveSafeIntegerOption } from '../../args/command-options';
import { defineUtilityCommand } from '../../cli/contract';

export const streamReplayCommand = defineUtilityCommand({
  path: ['stream', 'replay'],
  options: {
    file: { type: 'string', required: true },
    'max-events': positiveSafeIntegerOption
  },
  async *handle({ options }) {
    const maxEvents = options['max-events'];
    const limit = maxEvents === undefined ? {} : { maxEvents };

    for await (const { line } of readStreamRecords(options.file, limit)) {
      yield line + '\n';
    }
  }
});
