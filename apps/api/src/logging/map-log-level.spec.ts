import { mapNestLogLevelToPino } from './map-log-level';

describe('mapNestLogLevelToPino', () => {
  it('maps Nest levels onto pino levels', () => {
    expect(mapNestLogLevelToPino('verbose')).toBe('debug');
    expect(mapNestLogLevelToPino('debug')).toBe('debug');
    expect(mapNestLogLevelToPino('log')).toBe('info');
    expect(mapNestLogLevelToPino('warn')).toBe('warn');
    expect(mapNestLogLevelToPino('error')).toBe('error');
    expect(mapNestLogLevelToPino('fatal')).toBe('fatal');
  });
});
