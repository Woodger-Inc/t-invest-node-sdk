import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import type { OptionsSchema } from 'icore';
import { commandHelp, type CommandHelpName } from './help-catalog';
import { commandLineCommands } from './registry';

describe('commandHelp', () => {
  test('содержит справку для каждой preferred bootstrap-команды', () => {
    assert.deepEqual(
      Object.keys(commandHelp).sort(),
      [...commandLineCommands.names].sort()
    );
  });

  test('matches the documented options to each command schema', () => {
    for (const commandName of Object.keys(commandHelp) as CommandHelpName[]) {
      const help = commandHelp[commandName];
      const command = commandLineCommands.resolve(commandName.split(' '));
      const schema: OptionsSchema = command.command.options;
      const required = optionRows('required' in help ? help.required : []);
      const optional = optionRows('optional' in help ? help.optional : []);
      const rows = new Map([...required, ...optional]);

      assert.equal(rows.size, Object.keys(schema).length, commandName);

      for (const [name, option] of Object.entries(schema)) {
        const label = `${commandName} --${name}`;
        const row = option.required ? required.get(name) : rows.get(name);

        assert.ok(row, label);

        if (option.type !== 'boolean' && option.choices !== undefined) {
          const choices = row.match(/[a-z\d-]+(?:\|[a-z\d-]+)+/i)?.[0]
            ?? row.match(/^--[a-z\d-]+=([a-z\d-]+)(?:\s|$)/i)?.[1];

          assert.ok(choices, label);
          assert.deepEqual(
            choices.split('|').sort(),
            option.choices.map(String).sort(),
            label
          );
        }

        if (option.default !== undefined) {
          const match = row.match(/\(default: ([^)]+)\)/);

          assert.ok(match, label);
          assert.equal(match[1], String(option.default), label);
        }
      }
    }
  });
});

function optionRows(rows: readonly string[]): Map<string, string> {
  const options = new Map<string, string>();

  for (const row of rows) {
    for (const match of row.matchAll(/--([a-z][a-z\d-]*)/g)) {
      const name = match[1];

      assert.ok(name);
      options.set(name, row);

      // Строки режимов перечисляют несколько обязательных опций. В обычной
      // строке последующие --options могут быть ссылками на другие параметры.
      if (row.startsWith('--')) {
        break;
      }
    }
  }

  return options;
}
