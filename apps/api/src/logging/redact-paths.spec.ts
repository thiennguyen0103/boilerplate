import { PINO_REDACT_PATHS } from './redact-paths';

describe('PINO_REDACT_PATHS', () => {
  it('covers auth headers and common secret fields', () => {
    expect(PINO_REDACT_PATHS).toEqual(
      expect.arrayContaining([
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers["set-cookie"]',
        'req.body.password',
        'req.body.token',
        'req.body.accessToken',
        'req.body.refreshToken',
        'req.body.idToken',
        '*.password',
        '*.token',
        '*.accessToken',
        '*.refreshToken',
        '*.idToken',
      ]),
    );
  });
});
