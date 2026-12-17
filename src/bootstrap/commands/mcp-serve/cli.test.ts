import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { describe, test } from 'node:test';
import {
  deserializeMessage,
  isJSONRPCResultResponse
} from '@modelcontextprotocol/server';
import { createServer } from 'nice-grpc';
import {
  GetLastPricesResponse,
  MarketDataServiceDefinition
} from '../../../generated/marketdata';
import { OperationsServiceDefinition, PortfolioResponse } from '../../../generated/operations';
import { GetAccountsResponse, UsersServiceDefinition } from '../../../generated/users';

const accountId = 'fixture-account';
const instrumentId = 'fixture-instrument';
const token = 'fixture-token';
const clientInfo = { name: 't-invest-test', version: '1.0.0' };
const accounts = GetAccountsResponse.fromPartial({ accounts: [{ id: accountId }] });
const prices = GetLastPricesResponse.fromPartial({
  lastPrices: [{
    instrumentUid: instrumentId,
    price: { units: 100, nano: 125_000_000 },
    time: new Date('2026-12-10T10:00:00Z')
  }]
});
const portfolio = PortfolioResponse.fromPartial({
  totalAmountPortfolio: { units: 200, nano: 0, currency: 'rub' }
});

describe('mcpServeCommand', () => {
  test('serves read-only T-Invest tools over MCP stdio', { timeout: 20_000 }, async () => {
    const provider = createServer();
    const priceRequests: string[][] = [];

    provider.add({
      ...UsersServiceDefinition,
      methods: { getAccounts: UsersServiceDefinition.methods.getAccounts }
    }, {
      async getAccounts(_request, context) {
        assert.equal(context.metadata.get('authorization'), 'Bearer ' + token);

        return accounts;
      }
    });

    provider.add({
      ...MarketDataServiceDefinition,
      methods: { getLastPrices: MarketDataServiceDefinition.methods.getLastPrices }
    }, {
      async getLastPrices(request) {
        priceRequests.push(request.instrumentId);

        return prices;
      }
    });

    provider.add({
      ...OperationsServiceDefinition,
      methods: { getPortfolio: OperationsServiceDefinition.methods.getPortfolio }
    }, {
      async getPortfolio(request) {
        assert.equal(request.accountId, accountId);

        return portfolio;
      }
    });

    const port = await provider.listen('127.0.0.1:0');

    try {
      await checkMcpSession(port, '2025-11-25');
      await checkMcpSession(port, '2026-07-28');

      assert.deepEqual(priceRequests, [[instrumentId], [instrumentId]]);
    }
    finally {
      provider.forceShutdown();
    }
  });
});

async function checkMcpSession(port: number, version: '2025-11-25' | '2026-07-28'): Promise<void> {
  const cli = join(__dirname, '../../index.js');
  const child = spawn(process.execPath, [cli, 'mcp', 'serve', '--insecure'], {
    env: {
      ...process.env,
      T_INVEST_TOKEN: token,
      T_INVEST_ENDPOINT: '127.0.0.1:' + port
    },
    timeout: 8_000
  });
  const exited = once(child, 'close');
  let stderr = '';

  child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
    stderr += chunk;
  });

  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const replies = lines[Symbol.asyncIterator]();
  const modern = version === '2026-07-28';
  const envelope = modern ? {
    _meta: {
      'io.modelcontextprotocol/protocolVersion': version,
      'io.modelcontextprotocol/clientInfo': clientInfo,
      'io.modelcontextprotocol/clientCapabilities': {}
    }
  } : {};
  let requestId = 0;

  function write(message: Record<string, unknown>): void {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
  }

  async function request(method: string, params: Record<string, unknown> = {}) {
    requestId += 1;
    write({ id: requestId, method, params: { ...params, ...envelope } });

    const next = await replies.next();

    assert.equal(next.done, false, stderr);

    const response = deserializeMessage(next.value);

    assert.ok(isJSONRPCResultResponse(response), next.value);
    assert.equal(response.id, requestId);

    return response.result;
  }

  try {
    if (modern) {
      await request('server/discover');
    }
    else {
      await request('initialize', {
        protocolVersion: version,
        capabilities: {},
        clientInfo
      });

      write({ method: 'notifications/initialized' });
    }

    const listing = await request('tools/list');

    assertReadOnlyTools(listing['tools']);

    for (const [name, args, expected] of [
      ['list_accounts', undefined, accounts],
      ['get_last_prices', { instrumentIds: [' ' + instrumentId + ' '] }, prices],
      ['get_portfolio', { accountId }, portfolio]
    ] as const) {
      const result = await request('tools/call', { name, arguments: args });

      assertToolResult(result, expected);
    }

    const invalid = await request('tools/call', {
      name: 'get_last_prices',
      arguments: { instrumentIds: [] }
    });

    assert.equal(invalid['isError'], true);

    child.stdin.end();

    const exit = await exited;

    assert.deepEqual(exit, [0, null], stderr);

    const last = await replies.next();

    assert.equal(last.done, true);
    assert.equal(stderr, '');
  }
  finally {
    lines.close();
    child.kill();
  }
}

function assertReadOnlyTools(tools: unknown): void {
  assert.ok(Array.isArray(tools));

  const names: string[] = [];

  for (const value of tools) {
    const tool = asRecord(value);
    const name = tool['name'];
    const annotations = asRecord(tool['annotations']);

    assert.ok(typeof name === 'string');
    assert.equal(annotations['readOnlyHint'], true, name);

    names.push(name);
  }

  assert.deepEqual(names.sort(), ['get_last_prices', 'get_portfolio', 'list_accounts']);
}

function assertToolResult(result: Record<string, unknown>, expected: unknown): void {
  const expectedJson: unknown = JSON.parse(JSON.stringify(expected));
  const blocks = result['content'];

  assert.deepEqual(result['structuredContent'], expectedJson);
  assert.ok(Array.isArray(blocks));

  const content = asRecord(blocks[0]);
  const text = content['text'];

  assert.equal(content['type'], 'text');
  assert.ok(typeof text === 'string');
  assert.deepEqual(JSON.parse(text), expectedJson);
}

function asRecord(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === 'object' && value !== null && !Array.isArray(value));

  return value as Record<string, unknown>;
}
