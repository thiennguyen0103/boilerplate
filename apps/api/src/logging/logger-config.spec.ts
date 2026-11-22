import { createPinoParams } from './logger-config';

describe('createPinoParams', () => {
  const params = createPinoParams({
    level: 'log',
    pretty: false,
    apiPrefix: 'api/v1',
  });

  const pinoHttp = params.pinoHttp as {
    serializers?: {
      req?: (value: unknown) => unknown;
      res?: (value: unknown) => unknown;
    };
    redact?: { paths: string[] };
  };

  it('keeps only safe req fields in the access-log serializer', () => {
    expect(
      pinoHttp.serializers?.req?.({
        id: 'req-1',
        method: 'GET',
        url: '/api/v1/demo',
        headers: { cookie: 'refreshToken=secret' },
      }),
    ).toEqual({
      id: 'req-1',
      method: 'GET',
      url: '/api/v1/demo',
    });
  });

  it('keeps only statusCode in the res serializer', () => {
    expect(
      pinoHttp.serializers?.res?.({
        statusCode: 200,
        headers: {
          'set-cookie': ['refreshToken=super-secret; HttpOnly'],
        },
      }),
    ).toEqual({ statusCode: 200 });
  });

  it('redacts set-cookie as defense in depth', () => {
    expect(pinoHttp.redact?.paths).toEqual(
      expect.arrayContaining([
        'res.headers["set-cookie"]',
        'req.body.token',
        '*.token',
      ]),
    );
  });
});
