const SENSITIVE_FIELDS = new Set([
  'password',
  'token',
  'apikey',
  'apiKey',
  'api_key',
  'secret',
  'authorization',
  'auth',
  'creditcard',
  'creditCard',
  'credit_card',
  'ssn',
  'socialSecurity',
]);

const REDACTED = '[REDACTED]';

/**
 * Sanitizes an object by replacing sensitive field values with [REDACTED]
 * Performs deep traversal to sanitize nested objects and arrays
 */
export function sanitizeVariables(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeVariables(item));
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();

    if (SENSITIVE_FIELDS.has(lowerKey)) {
      sanitized[key] = REDACTED;
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeVariables(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Checks if a field name is sensitive
 */
export function isSensitiveField(fieldName: string): boolean {
  return SENSITIVE_FIELDS.has(fieldName.toLowerCase());
}
