import type { DataSources } from '../datasources/index.js';
import type { Logger } from '../utils/logger.js';
import type { AuthenticatedUser } from './auth.js';

export interface ApolloContext {
  dataSources: DataSources;
  requestId: string;
  logger: Logger;
  user: AuthenticatedUser | null;
}
