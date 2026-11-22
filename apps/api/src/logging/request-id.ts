import { randomUUID } from 'node:crypto';

export const REQUEST_ID_HEADER = 'x-request-id';

/** Inbound ids must be short and log-safe (no whitespace/control chars). */
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

/**
 * Prefer an inbound x-request-id when it passes the allowlist; otherwise generate a UUID.
 */
export function resolveRequestId(
  headerValue: string | string[] | undefined,
): string {
  const raw = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  const trimmed = raw?.trim();

  if (trimmed && REQUEST_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  return randomUUID();
}
