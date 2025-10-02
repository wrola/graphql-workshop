import { GraphQLError } from 'graphql';

export class NotFoundError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'NOT_FOUND',
      },
    });
  }
}

export class ExternalServiceError extends GraphQLError {
  constructor(message: string, serviceName: string) {
    super(message, {
      extensions: {
        code: 'EXTERNAL_SERVICE_ERROR',
        serviceName,
      },
    });
  }
}

export class DatabaseError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: {
        code: 'DATABASE_ERROR',
      },
    });
  }
}
