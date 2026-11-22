import {
  InvalidStorageKeyError,
  StorageObjectTooLargeError,
} from 'src/modules/storage/domain/errors/storage.errors';
import { assertValidStorageKey, assertWithinUploadLimit } from './storage-key';

describe('assertValidStorageKey', () => {
  it('normalizes backslashes', () => {
    expect(assertValidStorageKey('users\\a\\b.txt')).toBe('users/a/b.txt');
  });

  it('rejects empty keys', () => {
    expect(() => assertValidStorageKey('  ')).toThrow(InvalidStorageKeyError);
  });

  it('rejects path traversal and absolute keys', () => {
    expect(() => assertValidStorageKey('../secret')).toThrow(
      InvalidStorageKeyError,
    );
    expect(() => assertValidStorageKey('/etc/passwd')).toThrow(
      InvalidStorageKeyError,
    );
    expect(() => assertValidStorageKey('a/../b')).toThrow(
      InvalidStorageKeyError,
    );
  });
});

describe('assertWithinUploadLimit', () => {
  it('allows undefined sizes', () => {
    expect(() => assertWithinUploadLimit(undefined, 10)).not.toThrow();
  });

  it('rejects oversized objects', () => {
    expect(() => assertWithinUploadLimit(11, 10)).toThrow(
      StorageObjectTooLargeError,
    );
  });
});
