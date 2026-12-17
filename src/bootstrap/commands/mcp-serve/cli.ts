/**
 * Подключает сервер MCP к команде `mcp serve` и загружает его только при запуске команды.
 * За закрытие SDK отвечает runSdkCommand, за обмен сообщениями по stdio — сервер.
 */

import { withSdkOptions } from '../../args/command-options';
import { command } from '../../cli/contract';
import { TInvestNodeSDK } from '../../t-invest-node-sdk';
import { runSdkCommand } from '../sdk-command-lifecycle';

export const mcpServeCommand = command.define({
  path: ['mcp', 'serve'] as const,
  options: withSdkOptions(),
  async handle({ options }) {
    const { serveTInvestMcp } = await import('./server.js');

    await runSdkCommand(options, (config) => new TInvestNodeSDK(config), serveTInvestMcp);

    return undefined;
  }
});
