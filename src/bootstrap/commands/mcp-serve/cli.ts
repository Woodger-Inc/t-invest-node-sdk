/**
 * Запускает MCP как сервис icore. Сервер загружается только при вызове команды
 * и сам ведёт обмен по stdio, оставляя stdout для сообщений протокола.
 */

import { withSdkOptions } from '../../args/command-options';
import { command, requireSdk, sdkRoute } from '../../cli/contract';
import type { TInvestNodeSDK } from '../../t-invest-node-sdk';

export const mcpServeCommand = command.define({
  ...sdkRoute(['mcp', 'serve']),
  options: withSdkOptions(),
  async serve({ context }: { context: TInvestNodeSDK | undefined }, scope) {
    const { serveTInvestMcp } = await import('./server.js');

    await serveTInvestMcp(requireSdk(context), scope);
  }
});
