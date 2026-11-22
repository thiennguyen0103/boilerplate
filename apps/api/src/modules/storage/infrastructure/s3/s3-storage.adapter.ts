import { Readable } from 'node:stream';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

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
import { StorageObjectNotFoundError } from 'src/modules/storage/domain/errors/storage.errors';

export type S3StorageAdapterOptions = {
  region: string;
  bucket: string;
  maxUploadBytes: number;
  accessKeyId?: string;
  secretAccessKey?: string;
  endpoint?: string;
  forcePathStyle?: boolean;
};

export class S3StorageAdapter implements StoragePort {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly maxUploadBytes: number;

  constructor(options: S3StorageAdapterOptions) {
    this.bucket = options.bucket;
    this.maxUploadBytes = options.maxUploadBytes;

    this.client = new S3Client({
      region: options.region,
      endpoint: options.endpoint,
      forcePathStyle: options.forcePathStyle,
      ...(options.accessKeyId && options.secretAccessKey
        ? {
            credentials: {
              accessKeyId: options.accessKeyId,
              secretAccessKey: options.secretAccessKey,
            },
          }
        : {}),
    });
  }

  async put(input: PutObjectInput): Promise<void> {
    const key = assertValidStorageKey(input.key);
    const size = this.resolveSize(input);
    assertWithinUploadLimit(size, this.maxUploadBytes);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: input.body,
        ContentType: input.contentType,
        ContentLength: size,
      }),
    );
  }

  async get(key: string): Promise<StorageObject> {
    const normalizedKey = assertValidStorageKey(key);

    try {
      const result = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: normalizedKey,
        }),
      );

      if (!result.Body) {
        throw new StorageObjectNotFoundError(normalizedKey);
      }

      const body =
        result.Body instanceof Readable
          ? result.Body
          : Readable.fromWeb(result.Body as never);

      return {
        key: normalizedKey,
        body,
        contentType: result.ContentType,
        contentLength: result.ContentLength,
      };
    } catch (error) {
      this.rethrowNotFound(error, normalizedKey);
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    const normalizedKey = assertValidStorageKey(key);

    if (!(await this.exists(normalizedKey))) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: normalizedKey,
      }),
    );
  }

  async exists(key: string): Promise<boolean> {
    const normalizedKey = assertValidStorageKey(key);

    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: normalizedKey,
        }),
      );
      return true;
    } catch (error) {
      if (this.isNotFound(error)) {
        return false;
      }

      throw error;
    }
  }

  async getSignedUrl(input: GetSignedUrlInput): Promise<string> {
    const key = assertValidStorageKey(input.key);

    const command =
      input.operation === 'put'
        ? new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            ContentType: input.contentType,
          })
        : new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
          });

    return getSignedUrl(this.client, command, {
      expiresIn: input.expiresInSeconds,
    });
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

  private isNotFound(error: unknown): boolean {
    return (
      error instanceof S3ServiceException &&
      (error.name === 'NotFound' ||
        error.name === 'NoSuchKey' ||
        error.$metadata?.httpStatusCode === 404)
    );
  }

  private rethrowNotFound(error: unknown, key: string): void {
    if (this.isNotFound(error)) {
      throw new StorageObjectNotFoundError(key);
    }
  }
}
