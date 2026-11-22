import type { Params } from 'nestjs-pino';

import { mapNestLogLevelToPino, type NestLogLevel } from './map-log-level';
import { PINO_REDACT_PATHS } from './redact-paths';
import { REQUEST_ID_HEADER, resolveRequestId } from './request-id';

export type LoggerRuntimeConfig = {
  level: NestLogLevel;
  pretty: boolean;
  apiPrefix: string;
};

export function createPinoParams(config: LoggerRuntimeConfig): Params {
  const level = mapNestLogLevelToPino(config.level);
  const normalizedPrefix = config.apiPrefix.replace(/^\/+|\/+$/g, '');
  const healthPath = `/${normalizedPrefix}/health`;

  return {
    pinoHttp: {
      level,
      genReqId: (req, res) => {
        const header = req.headers[REQUEST_ID_HEADER];
        const id = resolveRequestId(
          typeof header === 'string' || Array.isArray(header)
            ? header
            : undefined,
        );
        res.setHeader(REQUEST_ID_HEADER, id);
        return id;
      },
      customProps: (req) => ({
        requestId: req.id,
      }),
      transport: config.pretty
        ? {
            target: 'pino-pretty',
            options: {
              singleLine: true,
              colorize: true,
              translateTime: 'SYS:standard',
            },
          }
        : undefined,
      redact: {
        paths: [...PINO_REDACT_PATHS],
        censor: '[Redacted]',
      },
      autoLogging: {
        ignore: (req) => {
          const url = req.url ?? '';
          return (
            url === healthPath ||
            url.startsWith(`${healthPath}?`) ||
            url === '/health' ||
            url.startsWith('/health?')
          );
        },
      },
      serializers: {
        // Match nestjs-pino/pino-http guidance: keep access logs minimal; never
        // dump default res.headers (would include Set-Cookie tokens).
        req: (req: { id?: string; method?: string; url?: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode?: number }) => ({
          statusCode: res.statusCode,
        }),
      },
    },
  };
}
