import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import packageJson from '../../../package.json';
import { renderVersionInfo } from './version';

describe('renderVersionInfo', () => {
  test('renders the package version as one line', () => {
    assert.equal(
      renderVersionInfo(),
      `t-invest-node-sdk ${packageJson.version}\n`
    );
  });
});
