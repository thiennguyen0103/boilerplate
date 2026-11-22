import { resolveRequestId } from './request-id';

describe('resolveRequestId', () => {
  it('uses a non-empty inbound header', () => {
    expect(resolveRequestId(' client-id ')).toBe('client-id');
  });

  it('uses the first value when the header is an array', () => {
    expect(resolveRequestId(['a', 'b'])).toBe('a');
  });

  it('generates a UUID when the header is missing', () => {
    const id = resolveRequestId(undefined);
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('generates a UUID when the inbound header is not allowlisted', () => {
    const id = resolveRequestId('bad id\nwith-newline');
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });
});
