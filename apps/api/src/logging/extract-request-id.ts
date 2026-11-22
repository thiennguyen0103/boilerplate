import type { Request } from 'express';

import { REQUEST_ID_HEADER } from './request-id';

export function extractRequestId(
  request: Request & { id?: string },
): string | undefined {
  if (typeof request.id === 'string' && request.id.length > 0) {
    return request.id;
  }

  const header = request.headers[REQUEST_ID_HEADER];
  if (typeof header === 'string' && header.trim()) {
    return header.trim();
  }

  return undefined;
}
