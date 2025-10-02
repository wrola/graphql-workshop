import type { DataSources } from '../datasources/index.js';
import type { Logger } from '../utils/logger.js';

export interface ApolloContext {
  dataSources: DataSources;
  requestId: string;
  logger: Logger;
}
