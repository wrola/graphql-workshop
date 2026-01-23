import { ApolloServer } from '@apollo/server';
import graphqlTag from 'graphql-tag';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDataSources } from '../datasources/index.js';
import type { ApolloContext } from '../types/context.js';
import type { SqliteDatabase } from '../utils/database.js';
import { closeDatabase, createDatabase } from '../utils/database.js';
import { logger } from '../utils/logger.js';
import { createLoggingPlugin } from './loggingPlugin.js';

const gql = graphqlTag.default || graphqlTag;

describe('loggingPlugin', () => {
  let mockLogger: ApolloContext['logger'];
  let dataSources: Awaited<ReturnType<typeof createDataSources>>;
  let db: SqliteDatabase;

  beforeEach(async () => {
    mockLogger = {
      debug: vi.fn(),
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    } as unknown as ApolloContext['logger'];

    const mockOmdbClient = {
      get: vi.fn(),
    } as any;

    db = await createDatabase(':memory:');
    dataSources = await createDataSources({
      db,
      omdbClient: mockOmdbClient,
    });
  });

  afterEach(async () => {
    if (db) {
      await closeDatabase(db);
    }
    vi.clearAllMocks();
  });

  it('should log request start and completion for successful query', async () => {
    const typeDefs = gql`
      type Query {
        hello: String!
      }
    `;

    const resolvers = {
      Query: {
        hello: () => 'Hello World',
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin()],
    });

    await server.start();

    const result = await server.executeOperation(
      {
        query: 'query { hello }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log request started
    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.objectContaining({
        msg: 'GraphQL request started',
        query: 'query { hello }',
      }),
    );

    // Should log operation resolved
    const infoOperationCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'Operation resolved',
    );
    expect(infoOperationCall).toBeDefined();
    expect(infoOperationCall[0]).toMatchObject({
      msg: 'Operation resolved',
      operationType: 'query',
    });

    // Should log request completed
    const infoCompletedCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL request completed',
    );
    expect(infoCompletedCall).toBeDefined();
    expect(infoCompletedCall[0]).toMatchObject({
      msg: 'GraphQL request completed',
      requestId: 'test-request-id',
      status: 'success',
    });
  });

  it('should log errors when query fails', async () => {
    const typeDefs = gql`
      type Query {
        failingQuery: String!
      }
    `;

    const resolvers = {
      Query: {
        failingQuery: () => {
          throw new Error('Test error');
        },
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin()],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query { failingQuery }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log error during execution
    const errorExecutionCall = (mockLogger.error as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'Encountered errors during GraphQL execution',
    );
    expect(errorExecutionCall).toBeDefined();
    expect(errorExecutionCall[0]).toMatchObject({
      msg: 'Encountered errors during GraphQL execution',
      requestId: 'test-request-id',
      errorCount: 1,
    });

    // Should log error in response
    const errorResponseCall = (mockLogger.error as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL request completed',
    );
    expect(errorResponseCall).toBeDefined();
    expect(errorResponseCall[0]).toMatchObject({
      msg: 'GraphQL request completed',
      status: 'error',
    });

    // Should log detailed error information
    const errorDetailsCall = (mockLogger.error as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL error details',
    );
    expect(errorDetailsCall).toBeDefined();
    expect(errorDetailsCall[0]).toMatchObject({
      msg: 'GraphQL error details',
      requestId: 'test-request-id',
    });
    expect(errorDetailsCall[0].message).toContain('error');
  });

  it('should include variables when logVariables is enabled', async () => {
    const typeDefs = gql`
      type Query {
        echo(message: String!): String!
      }
    `;

    const resolvers = {
      Query: {
        echo: (_parent: any, { message }: { message: string }) => message,
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin({ logVariables: true })],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query Echo($msg: String!) { echo(message: $msg) }',
        variables: { msg: 'test message', password: 'secret123' },
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log variables with sensitive data sanitized
    const infoCompletedCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL request completed',
    );
    expect(infoCompletedCall).toBeDefined();
    expect(infoCompletedCall[0]).toMatchObject({
      msg: 'GraphQL request completed',
      variables: {
        msg: 'test message',
        password: '[REDACTED]',
      },
    });
  });

  it('should include response body when logResponseBody is enabled', async () => {
    const typeDefs = gql`
      type Query {
        getData: String!
      }
    `;

    const resolvers = {
      Query: {
        getData: () => 'test data',
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin({ logResponseBody: true })],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query { getData }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log response data
    const infoCompletedCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL request completed',
    );
    expect(infoCompletedCall).toBeDefined();
    expect(infoCompletedCall[0]).toMatchObject({
      msg: 'GraphQL request completed',
      responseData: {
        getData: 'test data',
      },
    });
  });

  it('should log warning for slow field resolution (>100ms)', async () => {
    const typeDefs = gql`
      type Query {
        slowField: String!
      }
    `;

    const resolvers = {
      Query: {
        slowField: async () => {
          await new Promise((resolve) => setTimeout(resolve, 150));
          return 'slow result';
        },
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin()],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query { slowField }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log warning for slow field
    const warnCall = (mockLogger.warn as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'Slow field resolution',
    );
    expect(warnCall).toBeDefined();
    expect(warnCall[0]).toMatchObject({
      msg: 'Slow field resolution',
      fieldName: 'slowField',
      parentType: 'Query',
    });
    expect(warnCall[0].duration).toBeGreaterThan(100);
  });

  it('should log operation name and type', async () => {
    const typeDefs = gql`
      type Query {
        test: String!
      }
    `;

    const resolvers = {
      Query: {
        test: () => 'test',
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin()],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query TestOperation { test }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log operation resolved with name
    const infoOperationCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'Operation resolved',
    );
    expect(infoOperationCall).toBeDefined();
    expect(infoOperationCall[0]).toMatchObject({
      msg: 'Operation resolved',
      operationName: 'TestOperation',
      operationType: 'query',
    });

    // Should log request completed with operation name
    const infoCompletedCall = (mockLogger.info as any).mock.calls.find(
      (call: any[]) => call[0]?.msg === 'GraphQL request completed',
    );
    expect(infoCompletedCall).toBeDefined();
    expect(infoCompletedCall[0]).toMatchObject({
      msg: 'GraphQL request completed',
      operationName: 'TestOperation',
      operationType: 'query',
    });
  });

  it('should handle anonymous operations', async () => {
    const typeDefs = gql`
      type Query {
        test: String!
      }
    `;

    const resolvers = {
      Query: {
        test: () => 'test',
      },
    };

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [createLoggingPlugin()],
    });

    await server.start();

    await server.executeOperation(
      {
        query: 'query { test }',
      },
      {
        contextValue: {
          dataSources,
          requestId: 'test-request-id',
          logger: mockLogger,
          user: null,
        },
      },
    );

    await server.stop();

    // Should log anonymous for operations without a name
    expect(mockLogger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        msg: 'Operation resolved',
        operationName: 'anonymous',
      }),
    );
  });
});
