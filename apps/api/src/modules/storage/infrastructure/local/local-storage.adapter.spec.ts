import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

import {
  StorageObjectNotFoundError,
  StorageObjectTooLargeError,
  UnsupportedStorageOperationError,
} from 'src/modules/storage/domain/errors/storage.errors';
import { LocalStorageAdapter } from './local-storage.adapter';

describe('LocalStorageAdapter', () => {
  let root: string;
  let storage: LocalStorageAdapter;

  beforeEach(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'storage-local-'));
    storage = new LocalStorageAdapter(root, 1024);
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('puts and gets an object', async () => {
    await storage.put({
      key: 'users/1/avatar.txt',
      body: Buffer.from('hello'),
      contentType: 'text/plain',
    });

    const object = await storage.get('users/1/avatar.txt');
    const chunks: Buffer[] = [];
    for await (const chunk of object.body) {
      chunks.push(Buffer.from(chunk));
    }

    expect(Buffer.concat(chunks).toString('utf8')).toBe('hello');
    expect(await readFile(path.join(root, 'users/1/avatar.txt'), 'utf8')).toBe(
      'hello',
    );
    await expect(storage.exists('users/1/avatar.txt')).resolves.toBe(true);
  });

  it('puts from a readable stream', async () => {
    await storage.put({
      key: 'stream.bin',
      body: Readable.from([Buffer.from('abc')]),
      contentLength: 3,
    });

    await expect(storage.exists('stream.bin')).resolves.toBe(true);
  });

  it('rejects objects over the size limit', async () => {
    await expect(
      storage.put({
        key: 'big.bin',
        body: Buffer.alloc(2048),
      }),
    ).rejects.toBeInstanceOf(StorageObjectTooLargeError);
  });

  it('deletes an object', async () => {
    await storage.put({ key: 'gone.txt', body: Buffer.from('x') });
    await storage.delete('gone.txt');

    await expect(storage.exists('gone.txt')).resolves.toBe(false);
    await expect(storage.get('gone.txt')).rejects.toBeInstanceOf(
      StorageObjectNotFoundError,
    );
  });

  it('does not support signed URLs', async () => {
    await expect(
      storage.getSignedUrl({
        key: 'a.txt',
        expiresInSeconds: 60,
        operation: 'get',
      }),
    ).rejects.toBeInstanceOf(UnsupportedStorageOperationError);
  });
});
