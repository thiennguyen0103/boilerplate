import { UnsupportedStorageOperationError } from 'src/modules/storage/domain/errors/storage.errors';
import type { StoragePort } from '../ports/storage.port';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  const storage: jest.Mocked<StoragePort> = {
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
    getSignedUrl: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('normalizes keys before calling the port', async () => {
    const service = new StorageService(storage, undefined);
    storage.exists.mockResolvedValue(true);

    await service.exists('users\\a\\b.txt');

    expect(storage.exists).toHaveBeenCalledWith('users/a/b.txt');
  });

  it('builds a public URL when configured', () => {
    const service = new StorageService(storage, 'https://cdn.example.com/');

    expect(service.resolvePublicUrl('avatars/1.png')).toBe(
      'https://cdn.example.com/avatars/1.png',
    );
  });

  it('returns null when no public base URL is configured', () => {
    const service = new StorageService(storage, undefined);

    expect(service.resolvePublicUrl('avatars/1.png')).toBeNull();
  });

  it('forwards signed URL requests', async () => {
    const service = new StorageService(storage, undefined);
    storage.getSignedUrl.mockRejectedValue(
      new UnsupportedStorageOperationError('getSignedUrl', 'local'),
    );

    await expect(
      service.getSignedUrl({
        key: 'a.txt',
        expiresInSeconds: 30,
        operation: 'get',
      }),
    ).rejects.toBeInstanceOf(UnsupportedStorageOperationError);
  });
});
