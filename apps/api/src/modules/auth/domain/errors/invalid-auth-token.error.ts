export class InvalidAuthTokenError extends Error {
  constructor() {
    super('Invalid or expired token');
    this.name = 'InvalidAuthTokenError';
  }
}
