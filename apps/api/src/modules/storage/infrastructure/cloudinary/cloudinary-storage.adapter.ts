import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import { v2 as cloudinary } from 'cloudinary';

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
  StorageObjectNotFoundError,
  UnsupportedStorageOperationError,
} from 'src/modules/storage/domain/errors/storage.errors';

export type CloudinaryStorageAdapterOptions = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  maxUploadBytes: number;
};

/**
 * Maps StoragePort keys to Cloudinary `public_id` values.
 * Uses `resource_type: 'raw'` so arbitrary blobs behave like S3 objects.
 */
export class CloudinaryStorageAdapter implements StoragePort {
  private readonly maxUploadBytes: number;

  constructor(options: CloudinaryStorageAdapterOptions) {
    this.maxUploadBytes = options.maxUploadBytes;

    cloudinary.config({
      cloud_name: options.cloudName,
      api_key: options.apiKey,
      api_secret: options.apiSecret,
      secure: true,
    });
  }

  async put(input: PutObjectInput): Promise<void> {
    const key = assertValidStorageKey(input.key);
    const size = this.resolveSize(input);
    assertWithinUploadLimit(size, this.maxUploadBytes);

    const body =
      input.body instanceof Readable
        ? input.body
        : Readable.from(Buffer.from(input.body));

    await new Promise<void>((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          public_id: key,
          resource_type: 'raw',
          overwrite: true,
          invalidate: true,
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        },
      );

      pipeline(body, upload).catch(reject);
    });
  }

  async get(key: string): Promise<StorageObject> {
    const normalizedKey = assertValidStorageKey(key);

    if (!(await this.exists(normalizedKey))) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    const url = cloudinary.url(normalizedKey, {
      resource_type: 'raw',
      secure: true,
      type: 'upload',
    });

    const response = await fetch(url);

    if (!response.ok || !response.body) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    const contentLengthHeader = response.headers.get('content-length');
    const contentLength = contentLengthHeader
      ? Number(contentLengthHeader)
      : undefined;

    return {
      key: normalizedKey,
      body: Readable.fromWeb(response.body as never),
      contentType: response.headers.get('content-type') ?? undefined,
      contentLength: Number.isFinite(contentLength) ? contentLength : undefined,
    };
  }

  async delete(key: string): Promise<void> {
    const normalizedKey = assertValidStorageKey(key);

    if (!(await this.exists(normalizedKey))) {
      throw new StorageObjectNotFoundError(normalizedKey);
    }

    const result = await cloudinary.uploader.destroy(normalizedKey, {
      resource_type: 'raw',
      invalidate: true,
    });

    if (result.result !== 'ok' && result.result !== 'not found') {
      throw new Error(`Cloudinary delete failed: ${result.result}`);
    }
  }

  async exists(key: string): Promise<boolean> {
    const normalizedKey = assertValidStorageKey(key);

    try {
      await cloudinary.api.resource(normalizedKey, {
        resource_type: 'raw',
      });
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

    if (input.operation === 'put') {
      throw new UnsupportedStorageOperationError(
        'getSignedUrl(put)',
        'cloudinary',
      );
    }

    const expiresAt = Math.floor(Date.now() / 1000) + input.expiresInSeconds;

    return cloudinary.url(key, {
      resource_type: 'raw',
      type: 'upload',
      secure: true,
      sign_url: true,
      expires_at: expiresAt,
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
    if (!error || typeof error !== 'object') {
      return false;
    }

    const httpCode = (error as { http_code?: number }).http_code;
    const message = String((error as { message?: string }).message ?? '');

    return httpCode === 404 || /not found/i.test(message);
  }
}
