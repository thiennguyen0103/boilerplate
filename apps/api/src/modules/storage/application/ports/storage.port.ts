import type { Readable } from 'node:stream';

export type StorageBody = Buffer | Uint8Array | Readable;

export type SignedUrlOperation = 'get' | 'put';

export type PutObjectInput = {
  key: string;
  body: StorageBody;
  contentType?: string;
  contentLength?: number;
};

export type StorageObject = {
  key: string;
  body: Readable;
  contentType?: string;
  contentLength?: number;
};

export type GetSignedUrlInput = {
  key: string;
  expiresInSeconds: number;
  operation: SignedUrlOperation;
  contentType?: string;
};

export interface StoragePort {
  put(input: PutObjectInput): Promise<void>;
  get(key: string): Promise<StorageObject>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  getSignedUrl(input: GetSignedUrlInput): Promise<string>;
}
