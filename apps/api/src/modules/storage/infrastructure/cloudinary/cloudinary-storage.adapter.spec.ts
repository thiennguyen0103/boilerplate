import { Readable, Writable } from 'node:stream';

import {
  StorageObjectNotFoundError,
  UnsupportedStorageOperationError,
} from 'src/modules/storage/domain/errors/storage.errors';

const uploadStreamMock = jest.fn();
const destroyMock = jest.fn();
const resourceMock = jest.fn();
const urlMock = jest.fn();
const configMock = jest.fn();

jest.mock('cloudinary', () => ({
  v2: {
    config: (...args: unknown[]) => configMock(...args),
    uploader: {
      upload_stream: (...args: unknown[]) => uploadStreamMock(...args),
      destroy: (...args: unknown[]) => destroyMock(...args),
    },
    api: {
      resource: (...args: unknown[]) => resourceMock(...args),
    },
    url: (...args: unknown[]) => urlMock(...args),
  },
}));

import { CloudinaryStorageAdapter } from './cloudinary-storage.adapter';

describe('CloudinaryStorageAdapter', () => {
  let adapter: CloudinaryStorageAdapter;

  beforeEach(() => {
    jest.clearAllMocks();
    adapter = new CloudinaryStorageAdapter({
      cloudName: 'demo',
      apiKey: 'key',
      apiSecret: 'secret',
      maxUploadBytes: 1024,
    });
  });

  it('configures the Cloudinary SDK', () => {
    expect(configMock).toHaveBeenCalledWith({
      cloud_name: 'demo',
      api_key: 'key',
      api_secret: 'secret',
      secure: true,
    });
  });

  it('uploads a buffer as a raw asset', async () => {
    uploadStreamMock.mockImplementation((_options, callback) => {
      const writable = new Writable({
        write(_chunk, _encoding, done) {
          done();
        },
      });
      queueMicrotask(() => callback(undefined, { public_id: 'a.txt' }));
      return writable;
    });

    await adapter.put({
      key: 'users/1/a.txt',
      body: Buffer.from('hello'),
    });

    expect(uploadStreamMock).toHaveBeenCalledWith(
      expect.objectContaining({
        public_id: 'users/1/a.txt',
        resource_type: 'raw',
        overwrite: true,
      }),
      expect.any(Function),
    );
  });

  it('reports exists via the admin API', async () => {
    resourceMock.mockResolvedValue({ public_id: 'a.txt' });

    await expect(adapter.exists('a.txt')).resolves.toBe(true);
  });

  it('maps missing resources to not-found on get', async () => {
    resourceMock.mockRejectedValue({ http_code: 404, message: 'Not found' });

    await expect(adapter.get('missing.txt')).rejects.toBeInstanceOf(
      StorageObjectNotFoundError,
    );
  });

  it('creates signed delivery URLs for get', async () => {
    urlMock.mockReturnValue('https://res.cloudinary.com/demo/signed');

    await expect(
      adapter.getSignedUrl({
        key: 'a.txt',
        expiresInSeconds: 60,
        operation: 'get',
      }),
    ).resolves.toBe('https://res.cloudinary.com/demo/signed');

    expect(urlMock).toHaveBeenCalledWith(
      'a.txt',
      expect.objectContaining({
        resource_type: 'raw',
        sign_url: true,
      }),
    );
  });

  it('does not support signed put URLs', async () => {
    await expect(
      adapter.getSignedUrl({
        key: 'a.txt',
        expiresInSeconds: 60,
        operation: 'put',
      }),
    ).rejects.toBeInstanceOf(UnsupportedStorageOperationError);
  });

  it('deletes raw assets', async () => {
    resourceMock.mockResolvedValue({ public_id: 'a.txt' });
    destroyMock.mockResolvedValue({ result: 'ok' });

    await adapter.delete('a.txt');

    expect(destroyMock).toHaveBeenCalledWith('a.txt', {
      resource_type: 'raw',
      invalidate: true,
    });
  });

  it('accepts readable uploads', async () => {
    uploadStreamMock.mockImplementation((_options, callback) => {
      const writable = new Writable({
        write(_chunk, _encoding, done) {
          done();
        },
      });
      queueMicrotask(() => callback(undefined, { public_id: 'stream.bin' }));
      return writable;
    });

    await adapter.put({
      key: 'stream.bin',
      body: Readable.from([Buffer.from('abc')]),
      contentLength: 3,
    });
  });
});
