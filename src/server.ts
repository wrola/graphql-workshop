import 'dotenv/config';
import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginLandingPageGraphQLPlayground } from '@apollo/server-plugin-landing-page-graphql-playground';
import { startStandaloneServer } from '@apollo/server/standalone';
import { createDataSources } from './datasources/index.js';
import { resolvers, typeDefs } from './schema/index.js';
import type { ApolloContext } from './types/context.js';

async function startServer(): Promise<void> {
  try {
    const dataSources = await createDataSources();
    const server = new ApolloServer<ApolloContext>({
      typeDefs,
      resolvers,
      plugins: [ApolloServerPluginLandingPageGraphQLPlayground()],
    });

    const port = Number(process.env.PORT ?? 4000);

    const { url } = await startStandaloneServer(server, {
      listen: { port },
      context: async (): Promise<ApolloContext> => ({ dataSources }),
    });

    console.log(`Apollo Server ready at ${url}`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exitCode = 1;
  }
}

void startServer();
