import type {
  GetSignedUrlInput,
  PutObjectInput,
  StoragePort,
} from 'src/modules/storage/application/ports/storage.port';
import { assertValidStorageKey } from 'src/modules/storage/application/utils/storage-key';

export class StorageService {
  constructor(
    private readonly storage: StoragePort,
    private readonly publicBaseUrl: string | undefined,
  ) {}

  put(input: PutObjectInput) {
    return this.storage.put({
      ...input,
      key: assertValidStorageKey(input.key),
    });
  }

  get(key: string) {
    return this.storage.get(assertValidStorageKey(key));
  }

  delete(key: string) {
    return this.storage.delete(assertValidStorageKey(key));
  }

  exists(key: string) {
    return this.storage.exists(assertValidStorageKey(key));
  }

  getSignedUrl(input: GetSignedUrlInput) {
    return this.storage.getSignedUrl({
      ...input,
      key: assertValidStorageKey(input.key),
    });
  }

  /**
   * Builds a public URL when STORAGE_PUBLIC_BASE_URL is configured.
   * Does not verify the object exists or that the bucket is public.
   */
  resolvePublicUrl(key: string): string | null {
    if (!this.publicBaseUrl) {
      return null;
    }

    const normalizedKey = assertValidStorageKey(key);
    return `${this.publicBaseUrl.replace(/\/+$/, '')}/${normalizedKey}`;
  }
}
