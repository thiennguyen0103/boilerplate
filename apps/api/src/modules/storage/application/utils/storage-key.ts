import {
  InvalidStorageKeyError,
  StorageObjectTooLargeError,
} from 'src/modules/storage/domain/errors/storage.errors';

export function assertValidStorageKey(key: string): string {
  const trimmed = key.trim();

  if (!trimmed) {
    throw new InvalidStorageKeyError(key);
  }

  if (trimmed.startsWith('/') || trimmed.startsWith('\\')) {
    throw new InvalidStorageKeyError(key);
  }

  if (/^[a-zA-Z]:[\\/]/.test(trimmed)) {
    throw new InvalidStorageKeyError(key);
  }

  const normalized = trimmed.replace(/\\/g, '/');
  const segments = normalized.split('/');

  if (
    segments.some(
      (segment) => segment === '' || segment === '.' || segment === '..',
    )
  ) {
    throw new InvalidStorageKeyError(key);
  }

  return normalized;
}

export function assertWithinUploadLimit(
  size: number | undefined,
  maxBytes: number,
): void {
  if (size === undefined) {
    return;
  }

  if (size > maxBytes) {
    throw new StorageObjectTooLargeError(size, maxBytes);
  }
}
