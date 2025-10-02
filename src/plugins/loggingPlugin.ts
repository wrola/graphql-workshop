import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';
import { GraphQLError } from 'graphql';
import type { ApolloContext } from '../types/context.js';
import { logger } from '../utils/logger.js';
import { sanitizeVariables } from '../utils/sanitize.js';

interface LoggingPluginOptions {
  logVariables?: boolean;
  logResponseBody?: boolean;
}

export function createLoggingPlugin(
  options: LoggingPluginOptions = {},
): ApolloServerPlugin<ApolloContext> {
  const { logVariables = false, logResponseBody = false } = options;

  return {
    async requestDidStart({ request, contextValue }): Promise<GraphQLRequestListener<ApolloContext>> {
      const startTime = Date.now();
      const requestId = contextValue.requestId;
      const requestLogger = contextValue.logger;

      requestLogger.debug({
        msg: 'GraphQL request started',
        query: request.query,
      });

      return {
        async didResolveOperation({ operationName, operation }) {
          requestLogger.info({
            msg: 'Operation resolved',
            operationName: operationName || 'anonymous',
            operationType: operation?.operation,
          });
        },

        async executionDidStart() {
          return {
            willResolveField({ info }) {
              const fieldStartTime = Date.now();

              return () => {
                const fieldDuration = Date.now() - fieldStartTime;

                // Only log slow fields (>100ms)
                if (fieldDuration > 100) {
                  requestLogger.warn({
                    msg: 'Slow field resolution',
                    fieldName: info.fieldName,
                    parentType: info.parentType.name,
                    duration: fieldDuration,
                  });
                }
              };
            },
          };
        },

        async willSendResponse({ response, operation, operationName }) {
          const duration = Date.now() - startTime;
          const hasErrors = response.body.kind === 'single' && response.body.singleResult.errors;

          const logData: Record<string, unknown> = {
            msg: 'GraphQL request completed',
            requestId,
            operationType: operation?.operation,
            operationName: operationName || 'anonymous',
            duration,
            status: hasErrors ? 'error' : 'success',
          };

          // Include variables if enabled
          if (logVariables && request.variables) {
            logData.variables = sanitizeVariables(request.variables);
          }

          // Include response body if enabled (be careful with this in production)
          if (logResponseBody && response.body.kind === 'single') {
            logData.responseData = response.body.singleResult.data;
          }

          // Log errors separately
          if (hasErrors && response.body.kind === 'single') {
            const errors = response.body.singleResult.errors || [];
            logData.errorCount = errors.length;

            requestLogger.error(logData);

            // Log detailed error information
            errors.forEach((error, index: number) => {
              requestLogger.error({
                msg: 'GraphQL error details',
                requestId,
                errorIndex: index,
                message: error.message,
                path: error.path,
                locations: error.locations,
                extensions: error.extensions,
              });
            });
          } else {
            requestLogger.info(logData);
          }
        },

        async didEncounterErrors({ errors }) {
          requestLogger.error({
            msg: 'Encountered errors during GraphQL execution',
            requestId,
            errorCount: errors.length,
            errors: errors.map((error) => ({
              message: error.message,
              path: error.path,
              extensions: error.extensions,
            })),
          });
        },
      };
    },
  };
}
