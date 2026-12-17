/**
 * Предоставляет операции чтения SDK как инструменты MCP поверх stdio.
 * Сервер пишет в stdout только сообщения протокола, а ошибки выводит в stderr.
 * Созданием и закрытием SDK управляет вызывающая команда.
 */

import { fromJsonSchema, McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { serveStdio, StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import type { ResourceScope } from 'icore';
import { cliName, cliVersion } from '../../cli/version';
import type { TInvestNodeSDK } from '../../t-invest-node-sdk';

const readOnlyAnnotations = { readOnlyHint: true };
const identifierSchema = { type: 'string', pattern: '\\S' } as const;

/** Ждёт закрытия транспорта MCP. Переданный SDK остаётся у вызывающей команды. */
export async function serveTInvestMcp(
  sdk: TInvestNodeSDK,
  scope: ResourceScope
): Promise<void> {
  const transport = new StdioServerTransport();
  const connection = serveStdio(() => createServer(sdk), {
    transport,
    onerror(error) {
      console.error(error.message);
    }
  });

  scope.defer(() => connection.close());

  await new Promise<void>((resolve) => {
    // Сохраняем обработчик serveStdio, который закрывает экземпляр MCP.
    const onclose = transport.onclose;

    transport.onclose = () => {
      resolve();
      onclose?.();
    };
  });
}

/** Регистрирует только операции чтения и передаёт сигнал отмены каждого вызова MCP в SDK. */
function createServer(sdk: TInvestNodeSDK): McpServer {
  const server = new McpServer({ name: cliName, version: cliVersion });

  server.registerTool(
    'list_accounts',
    {
      description: 'List the T-Invest accounts accessible to the configured token.',
      inputSchema: fromJsonSchema({
        type: 'object',
        properties: {},
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async (_args, { mcpReq: { signal } }) => {
      const response = await sdk.users.getAccounts({}, { signal });

      return asToolResult({ ...response });
    }
  );

  server.registerTool(
    'get_last_prices',
    {
      description: 'Get the most recent trade prices for one or more instruments.',
      inputSchema: fromJsonSchema<{ instrumentIds: string[] }>({
        type: 'object',
        properties: {
          instrumentIds: {
            type: 'array',
            description: 'Instrument UIDs, FIGIs, or identifiers in ticker_classCode format.',
            minItems: 1,
            items: identifierSchema
          }
        },
        required: ['instrumentIds'],
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async ({ instrumentIds }, { mcpReq: { signal } }) => {
      const response = await sdk.marketData.getLastPrices({
        instrumentId: instrumentIds.map((id) => id.trim())
      }, { signal });

      return asToolResult({ ...response });
    }
  );

  server.registerTool(
    'get_portfolio',
    {
      description: 'Get position details and portfolio totals for a T-Invest account.',
      inputSchema: fromJsonSchema<{ accountId: string }>({
        type: 'object',
        properties: { accountId: identifierSchema },
        required: ['accountId'],
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async ({ accountId }, { mcpReq: { signal } }) => {
      const response = await sdk.operations.getPortfolio(
        { accountId: accountId.trim() },
        { signal }
      );

      return asToolResult({ ...response });
    }
  );

  return server;
}

/** Дублирует структурированный ответ в текстовом блоке для клиентов, читающих только content. */
function asToolResult(data: Record<string, unknown>): CallToolResult {
  return {
    structuredContent: data,
    content: [{ type: 'text', text: JSON.stringify(data) }]
  };
}
