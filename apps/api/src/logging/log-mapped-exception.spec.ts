import { Logger } from '@nestjs/common';

import { logMappedException } from './log-mapped-exception';

describe('logMappedException', () => {
  const logger = {
    error: jest.fn(),
    warn: jest.fn(),
  } as unknown as Logger;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('logs 5xx as error with stack', () => {
    const error = new Error('boom');
    logMappedException(logger, error, 500, 'req-1');

    expect(logger.error).toHaveBeenCalledWith(
      '[req-1] Error: boom',
      error.stack,
    );
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('logs 4xx as warn', () => {
    const error = new Error('nope');
    error.name = 'NotFoundError';
    logMappedException(logger, error, 404);

    expect(logger.warn).toHaveBeenCalledWith('NotFoundError: nope');
    expect(logger.error).not.toHaveBeenCalled();
  });
});
