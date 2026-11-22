import { Logger } from '@nestjs/common';

/**
 * Shared logging for domain→HTTP exception filters.
 * 5xx → error (with stack); 4xx → warn.
 */
export function logMappedException(
  logger: Logger,
  error: Error,
  statusCode: number,
  requestId?: string,
): void {
  const prefix = requestId ? `[${requestId}] ` : '';

  if (statusCode >= 500) {
    logger.error(`${prefix}${error.name}: ${error.message}`, error.stack);
    return;
  }

  logger.warn(`${prefix}${error.name}: ${error.message}`);
}
