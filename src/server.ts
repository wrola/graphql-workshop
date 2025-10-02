import 'dotenv/config';
import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginLandingPageGraphQLPlayground } from '@apollo/server-plugin-landing-page-graphql-playground';
import { startStandaloneServer } from '@apollo/server/standalone';
import { randomUUID } from 'crypto';
import { createDataSources } from './datasources/index.js';
import { createLoggingPlugin } from './plugins/loggingPlugin.js';
import { resolvers, typeDefs } from './schema/index.js';
import type { ApolloContext } from './types/context.js';
import { logger } from './utils/logger.js';

async function startServer(): Promise<void> {
  try {
    const dataSources = await createDataSources();

    const enableRequestLogging = process.env.LOG_REQUESTS !== 'false';
    const logVariables = process.env.LOG_VARIABLES === 'true';
    const logResponseBody = process.env.LOG_RESPONSE_BODY === 'true';

    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [
        ApolloServerPluginLandingPageGraphQLPlayground(),
        ...(enableRequestLogging
          ? [createLoggingPlugin({ logVariables, logResponseBody })]
          : []),
      ],
    });

    const port = Number(process.env.PORT ?? 4000);

    const { url } = await startStandaloneServer(server, {
      listen: { port },
      context: async (): Promise<ApolloContext> => {
        const requestId = randomUUID();
        const requestLogger = logger.child({ requestId });

        return {
          dataSources,
          requestId,
          logger: requestLogger,
        };
      },
    });

    logger.info({ port, url }, 'Apollo Server ready');
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exitCode = 1;
  }
}

void startServer();
