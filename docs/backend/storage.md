# Storage module

Configurable object storage for the API. Consumers import `StorageModule` and use `StorageService` (or inject `STORAGE_TOKENS.STORAGE`).

There is **no** HTTP upload API in this module yet. Wire uploads from feature modules when needed.

## Configuration

| Variable                                    | Purpose                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| `STORAGE_PROVIDER`                          | `local` (default), `s3`, or `cloudinary`                                   |
| `STORAGE_LOCAL_DIRECTORY`                   | Filesystem root for local provider. Default `./uploads`                    |
| `STORAGE_MAX_UPLOAD_BYTES`                  | Max object size enforced on `put`. Default `10485760` (10 MiB)             |
| `STORAGE_PUBLIC_BASE_URL`                   | Optional CDN/public prefix for `resolvePublicUrl`                          |
| `S3_REGION` / `S3_BUCKET`                   | Required when provider is `s3`                                             |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Optional together; omit to use the AWS default credential chain (IAM/IRSA) |
| `S3_ENDPOINT`                               | Optional custom endpoint (MinIO, LocalStack)                               |
| `S3_FORCE_PATH_STYLE`                       | Path-style addressing for MinIO-style endpoints                            |
| `CLOUDINARY_CLOUD_NAME`                     | Required when provider is `cloudinary`                                     |
| `CLOUDINARY_API_KEY`                        | Required when provider is `cloudinary`                                     |
| `CLOUDINARY_API_SECRET`                     | Required when provider is `cloudinary`                                     |

## Port surface

- `put({ key, body, contentType?, contentLength? })`
- `get(key)` → readable stream (+ metadata when the provider supplies it)
- `delete(key)` / `exists(key)`
- `getSignedUrl({ key, expiresInSeconds, operation })`
  - **s3:** get and put
  - **cloudinary:** get only (put signed uploads are not a single URL; throws `UnsupportedStorageOperationError`)
  - **local:** unsupported

Keys are caller-owned. Prefer prefixes such as `users/{userId}/{uuid}-{safeName}`. The module rejects empty keys, absolute paths, and `..` segments.

## Providers

- **local:** writes under `STORAGE_LOCAL_DIRECTORY`. Use `get` to stream bytes through the app.
- **s3:** `@aws-sdk/client-s3` + request presigner. Point `S3_ENDPOINT` + `S3_FORCE_PATH_STYLE=true` at MinIO when needed.
- **cloudinary:** official `cloudinary` SDK. Objects are stored as **raw** assets (`public_id` = storage key) so arbitrary files match the S3-like blob port. Image transformation URLs are out of scope for this port.

## Usage

```ts
import { StorageModule } from 'src/modules/storage/storage.module';
import { StorageService } from 'src/modules/storage/application/services/storage.service';

@Module({
  imports: [StorageModule],
})
export class ExampleModule {}

// ...
await this.storage.put({
  key: `users/${userId}/avatar.png`,
  body: buffer,
  contentType: 'image/png',
});
```

MIME allowlists and multipart HTTP limits belong in the feature/presentation layer; `STORAGE_MAX_UPLOAD_BYTES` is a storage-level safety net only.

## Out of scope

- File metadata tables
- Public-read bucket ACL management
- MinIO service in `docker-compose` (document endpoint wiring instead)
- Cloudinary image transformation helpers (use Cloudinary URLs in a feature module if needed)
- Virus scanning / image re-encoding
