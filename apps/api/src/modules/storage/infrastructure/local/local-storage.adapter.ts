import { createReadStream, createWriteStream } from 'node:fs';
import { access, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import type {
  GetSignedUrlInput,
  PutObjectInput,
  StorageObject,
  StoragePort,
} from 'src/modules/storage/application/ports/storage.port';
import {
  assertValidStorageKey,
  assertWithinUploadLimit,
} from 'src/modules/storage/application/utils/storage-key';
import {
  InvalidStorageKeyError,
  StorageObjectNotFoundError,
  UnsupportedStorageOperationError,
} from 'src/modules/storage/domain/errors/storage.errors';

export class LocalStorageAdapter implements StoragePort {
  private readonly rootDirectory: string;

  constructor(
    rootDirectory: string,
    private readonly maxUploadBytes: number,
  ) {
    this.rootDirectory = path.resolve(rootDirectory);
  }

  async put(input: PutObjectInput): Promise<void> {
    const key = assertValidStorageKey(input.key);
    const size = this.resolveSize(input);
    assertWithinUploadLimit(size, this.maxUploadBytes);

    const filePath = this.resolvePath(key);
    await mkdir(path.dirname(filePath), { recursive: true });

    const body =
      input.body instanceof Readable
        ? input.body
        : Readable.from(Buffer.from(input.body));

    await pipeline(body, createWriteStream(filePath));
  }

  async get(key: string): Promise<StorageObject> {
    const normalizedKey = assertValidStorageKey(key);
    const filePath = this.resolvePath(normalizedKey);

    if (!(await this.fileExists(filePath))) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    return {
      key: normalizedKey,
      body: createReadStream(filePath),
    };
  }

  async delete(key: string): Promise<void> {
    const normalizedKey = assertValidStorageKey(key);
    const filePath = this.resolvePath(normalizedKey);

    if (!(await this.fileExists(filePath))) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    await unlink(filePath);
  }

  async exists(key: string): Promise<boolean> {
    const normalizedKey = assertValidStorageKey(key);
    return this.fileExists(this.resolvePath(normalizedKey));
  }

  async getSignedUrl(_input: GetSignedUrlInput): Promise<string> {
    throw new UnsupportedStorageOperationError('getSignedUrl', 'local');
  }

  private resolvePath(key: string): string {
    const absolute = path.resolve(this.rootDirectory, key);
    const relative = path.relative(this.rootDirectory, absolute);

    if (
      relative.startsWith('..') ||
      path.isAbsolute(relative) ||
      relative === ''
    ) {
      throw new InvalidStorageKeyError(key);
    }

    return absolute;
  }

  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  private resolveSize(input: PutObjectInput): number | undefined {
    if (input.contentLength !== undefined) {
      return input.contentLength;
    }

    if (Buffer.isBuffer(input.body) || input.body instanceof Uint8Array) {
      return input.body.byteLength;
    }

    return undefined;
  }
}
