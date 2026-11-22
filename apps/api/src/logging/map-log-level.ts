export type NestLogLevel =
  | 'fatal'
  | 'error'
  | 'warn'
  | 'log'
  | 'debug'
  | 'verbose';

export type PinoLogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug';

/**
 * Maps Nest/Config LOG_LEVEL values onto pino levels.
 * Nest `verbose` and `debug` both map to pino `debug`.
 */
export function mapNestLogLevelToPino(level: NestLogLevel): PinoLogLevel {
  switch (level) {
    case 'verbose':
    case 'debug':
      return 'debug';
    case 'log':
      return 'info';
    case 'warn':
      return 'warn';
    case 'error':
      return 'error';
    case 'fatal':
      return 'fatal';
    default: {
      const _exhaustive: never = level;
      return _exhaustive;
    }
  }
}
