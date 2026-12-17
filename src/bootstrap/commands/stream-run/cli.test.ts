import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { createOutput, createTerminalApp } from 'icore';
import { command as cli } from '../../cli/contract';
import { openSdk } from '../sdk-command-lifecycle';
import { createCommandRunner } from '../command.test.runner';
import type { TInvestOptions } from '../../../application/dto/t-invest-options';
import {
  SubscriptionAction,
  TradeSourceType,
  type MarketDataRequest,
  type MarketDataResponse
} from '../../../generated/marketdata';
import { maxInt32 } from '../../args/command-options';
import type {
  PortfolioStreamRequest,
  PortfolioStreamResponse
} from '../../../generated/operations';
import type { TradesStreamResponse } from '../../../generated/orders';
import { createStreamRunCommand } from './cli';
import type { StreamRunSdk } from './stream-session';

async function* responses<T>(...items: T[]): AsyncIterable<T> {
  for (const item of items) {
    yield item;
  }
}

async function collectRequests<T>(requests: AsyncIterable<T>): Promise<T[]> {
  const result: T[] = [];

  for await (const request of requests) {
    result.push(request);
  }

  return result;
}

function createUnusedStream(name: string) {
  return () => {
    throw new Error(`${name} should not be called`);
  };
}

describe('createStreamRunCommand', () => {
  test('runs the portfolio stream and closes the SDK after output', async () => {
    let receivedOptions: TInvestOptions | undefined;
    let receivedRequest: PortfolioStreamRequest | undefined;
    let closeCalls = 0;
    const command = createStreamRunCommand({
      readConfig: async () =>
        JSON.stringify({
          stream: 'operations.portfolioStream',
          accounts: ['account-id'],
          runtime: {
            maxEvents: 1
          }
        }),
      now: () => new Date('2026-06-29T12:00:00.000Z')
    });
    const run = createCommandRunner(command, (options) => {
      receivedOptions = options;

      return {
        marketdataStream: {
          marketDataStream: createUnusedStream('marketDataStream'),
          marketDataServerSideStream: createUnusedStream(
            'marketDataServerSideStream'
          )
        },
        operationsStream: {
          portfolioStream(request) {
            receivedRequest = request;

            return responses({
              portfolio: {
                accountId: 'account-id'
              }
            } as PortfolioStreamResponse);
          },
          positionsStream: createUnusedStream('positionsStream')
        },
        ordersStream: {
          tradesStream: createUnusedStream('tradesStream')
        },
        close() {
          closeCalls += 1;
        }
      };
    });

    const output = await run(
      [
        'stream',
        'run',
        '--config=stream.json',
        '--token=token',
        '--endpoint=localhost:50051'
      ]
    );

    const lines = output.trim().split('\n');

    assert.deepEqual(receivedOptions, {
      token: 'token',
      endpoint: 'localhost:50051'
    });
    assert.deepEqual(receivedRequest, {
      accounts: ['account-id'],
      pingSettings: undefined
    });
    assert.equal(closeCalls, 1);

    const [line] = lines;

    if (line === undefined) {
      throw new Error('Expected stream output line');
    }

    assert.deepEqual(JSON.parse(line), {
      stream: 'operations.portfolioStream',
      sequence: 1,
      receivedAt: '2026-06-29T12:00:00.000Z',
      type: 'portfolio',
      payload: {
        accountId: 'account-id'
      }
    });
  });

  test('cancels the stream before releasing the SDK when stdout fails', async () => {
    const events: string[] = [];
    const command = createStreamRunCommand({
      readConfig: async () => JSON.stringify({
        stream: 'operations.portfolioStream',
        accounts: ['account-id']
      })
    });
    const app = createTerminalApp({
      commands: cli.registry([command]),
      createContext({ options }, scope) {
        return openSdk<StreamRunSdk>(options, scope, () => ({
          marketdataStream: {
            marketDataStream: createUnusedStream('marketDataStream'),
            marketDataServerSideStream: createUnusedStream('marketDataServerSideStream')
          },
          operationsStream: {
            portfolioStream(_request, call) {
              call?.signal?.addEventListener('abort', () => events.push('abort'));

              return responses({
                portfolio: { accountId: 'account-id' }
              } as PortfolioStreamResponse);
            },
            positionsStream: createUnusedStream('positionsStream')
          },
          ordersStream: { tradesStream: createUnusedStream('tradesStream') },
          close() {
            events.push('close');
          }
        }));
      },
      output: createOutput({
        stdout: {
          write() {
            throw new Error('stdout failed');
          }
        },
        stderr: {
          write(chunk) {
            events.push(chunk.trim());
          }
        }
      })
    });

    const code = await app.run([
      'stream', 'run', '--config=stream.json', '--token=token', '--endpoint=localhost:50051'
    ]);

    assert.equal(code, 1);
    assert.deepEqual(events, ['abort', 'close', 'stdout failed']);
  });

  test('applies runtime overrides from CLI options', async () => {
    const command = createStreamRunCommand({
      readConfig: async () =>
        JSON.stringify({
          stream: 'orders.tradesStream',
          accounts: ['account-id'],
          runtime: {
            maxEvents: 1
          }
        }),
      now: () => new Date('2026-06-29T12:00:00.000Z')
    });
    const run = createCommandRunner(command, () => {
      return {
        marketdataStream: {
          marketDataStream: createUnusedStream('marketDataStream'),
          marketDataServerSideStream: createUnusedStream(
            'marketDataServerSideStream'
          )
        },
        operationsStream: {
          portfolioStream: createUnusedStream('portfolioStream'),
          positionsStream: createUnusedStream('positionsStream')
        },
        ordersStream: {
          tradesStream() {
            return responses(
              {
                ping: {
                  time: new Date('2026-06-29T12:00:00.000Z')
                }
              } as TradesStreamResponse,
              {
                orderTrades: {
                  orderId: 'order-id'
                }
              } as TradesStreamResponse
            );
          }
        },
        // Тестовый SDK не владеет ресурсами.
        // oxlint-disable-next-line no-empty-function
        close() {}
      };
    });

    const output = await run(
      [
        'stream',
        'run',
        '--config=stream.json',
        '--token=token',
        '--endpoint=localhost:50051',
        '--max-events=2',
        '--include-pings',
        '--raw'
      ]
    );

    assert.deepEqual(
      output.trim().split('\n').map(
        (line): unknown => JSON.parse(line) as unknown
      ),
      [
        {
          ping: {
            time: '2026-06-29T12:00:00.000Z'
          }
        },
        {
          orderTrades: {
            orderId: 'order-id'
          }
        }
      ]
    );
  });

  test(
    'applies negated boolean runtime overrides from CLI options',
    async () => {
      const command = createStreamRunCommand({
        readConfig: async () =>
          JSON.stringify({
            stream: 'orders.tradesStream',
            accounts: ['account-id'],
            runtime: {
              maxEvents: 1,
              includePings: true,
              raw: true
            }
          }),
        now: () => new Date('2026-06-29T12:00:00.000Z')
      });
      const run = createCommandRunner(command, () => {
        return {
          marketdataStream: {
            marketDataStream: createUnusedStream('marketDataStream'),
            marketDataServerSideStream: createUnusedStream(
              'marketDataServerSideStream'
            )
          },
          operationsStream: {
            portfolioStream: createUnusedStream('portfolioStream'),
            positionsStream: createUnusedStream('positionsStream')
          },
          ordersStream: {
            tradesStream() {
              return responses(
                {
                  ping: {
                    time: new Date('2026-06-29T12:00:00.000Z')
                  }
                } as TradesStreamResponse,
                {
                  orderTrades: {
                    orderId: 'order-id'
                  }
                } as TradesStreamResponse
              );
            }
          },
          // Тестовый SDK не владеет ресурсами.
          // oxlint-disable-next-line no-empty-function
          close() {}
        };
      });

      const output = await run(
        [
          'stream',
          'run',
          '--config=stream.json',
          '--token=token',
          '--endpoint=localhost:50051',
          '--no-include-pings',
          '--no-raw'
        ]
      );

      assert.deepEqual(JSON.parse(output.trim()), {
        stream: 'orders.tradesStream',
        sequence: 1,
        receivedAt: '2026-06-29T12:00:00.000Z',
        type: 'orderTrades',
        payload: {
          orderId: 'order-id'
        }
      });
    }
  );

  test('rejects assigned values for boolean runtime options', async () => {
    const command = createStreamRunCommand({
      readConfig() {
        throw new Error('Config should not be read');
      }
    });
    const run = createCommandRunner(command, () => {
      throw new Error('SDK should not be created');
    });

    await assert.rejects(
      () =>
        run(
          [
            'stream',
            'run',
            '--config=stream.json',
            '--raw=false'
          ]
        ),
      /Expected '--raw' as boolean flag/
    );
  });

  test('rejects invalid config before sdk creation', async () => {
    let createSdkCalls = 0;
    const command = createStreamRunCommand({
      readConfig: async () =>
        JSON.stringify({
          stream: 'marketdata.marketDataStream',
          requests: []
        })
    });
    const run = createCommandRunner(command, () => {
      createSdkCalls += 1;

      throw new Error('sdk should not be created');
    });

    await assert.rejects(
      () =>
        run(
          [
            'stream',
            'run',
            '--config=stream.json'
          ]
        ),
      /Expected 'requests' to contain at least one market data stream request/
    );
    assert.equal(createSdkCalls, 0);
  });

  test(
    'rejects order book depth outside int32 before sdk creation',
    async () => {
      const command = createStreamRunCommand({
        readConfig: async () =>
          JSON.stringify({
            stream: 'marketdata.marketDataServerSideStream',
            subscriptions: {
              orderBooks: [{
                instrumentId: 'instrument-id',
                depth: 2_147_483_648
              }]
            }
          })
      });
      const run = createCommandRunner(command, () => {
        throw new Error('sdk should not be created');
      });

      await assert.rejects(
        () =>
          run(
            ['stream', 'run', '--config=stream.json']
          ),
        new RegExp(
          `Expected 'subscriptions\\.orderBooks\\[\\]\\.depth' to be less than or equal to ${maxInt32}`
        )
      );
    }
  );

  test(
    'runs market data bidirectional stream with initial requests',
    async () => {
      let receivedRequests: Promise<MarketDataRequest[]> | undefined;
      const command = createStreamRunCommand({
        readConfig: async () =>
          JSON.stringify({
            stream: 'marketdata.marketDataStream',
            requests: [
              {
                type: 'subscribeTrades',
                instruments: [
                  {
                    instrumentId: 'trade-id'
                  }
                ]
              }
            ],
            runtime: {
              maxEvents: 1
            }
          }),
        now: () => new Date('2026-06-29T12:00:00.000Z')
      });
      const run = createCommandRunner(command, () => {
        return {
          marketdataStream: {
            marketDataStream(requests) {
              receivedRequests = collectRequests(requests);

              return responses({
                trade: {
                  instrumentUid: 'trade-id'
                }
              } as MarketDataResponse);
            },
            marketDataServerSideStream: createUnusedStream(
              'marketDataServerSideStream'
            )
          },
          operationsStream: {
            portfolioStream: createUnusedStream('portfolioStream'),
            positionsStream: createUnusedStream('positionsStream')
          },
          ordersStream: {
            tradesStream: createUnusedStream('tradesStream')
          },
          // Тестовый SDK не владеет ресурсами.
          // oxlint-disable-next-line no-empty-function
          close() {}
        };
      });

      const output = await run(
        [
          'stream',
          'run',
          '--config=stream.json',
          '--token=token',
          '--endpoint=localhost:50051'
        ]
      );

      if (receivedRequests === undefined) {
        throw new Error(
          'Expected marketDataStream to receive initial requests'
        );
      }

      assert.deepEqual(await receivedRequests, [
        {
          subscribeTradesRequest: {
            subscriptionAction:
              SubscriptionAction.SUBSCRIPTION_ACTION_SUBSCRIBE,
            instruments: [
              {
                figi: '',
                instrumentId: 'trade-id'
              }
            ],
            tradeSource: TradeSourceType.TRADE_SOURCE_UNSPECIFIED,
            withOpenInterest: false
          }
        }
      ]);
      assert.deepEqual(JSON.parse(output.trim()), {
        stream: 'marketdata.marketDataStream',
        sequence: 1,
        receivedAt: '2026-06-29T12:00:00.000Z',
        type: 'trade',
        payload: {
          instrumentUid: 'trade-id'
        }
      });
    }
  );
});
