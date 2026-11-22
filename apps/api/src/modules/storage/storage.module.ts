import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { StoragePort } from './application/ports/storage.port';
import { StorageService } from './application/services/storage.service';
import { CloudinaryStorageAdapter } from './infrastructure/cloudinary/cloudinary-storage.adapter';
import { LocalStorageAdapter } from './infrastructure/local/local-storage.adapter';
import { S3StorageAdapter } from './infrastructure/s3/s3-storage.adapter';
import { STORAGE_TOKENS } from './storage.tokens';

@Module({
  providers: [
    {
      provide: STORAGE_TOKENS.STORAGE,
      inject: [ConfigService],
      useFactory: (config: ConfigService): StoragePort => {
        const provider = config.getOrThrow<'local' | 's3' | 'cloudinary'>(
          'storage.provider',
        );
        const maxUploadBytes = config.getOrThrow<number>(
          'storage.maxUploadBytes',
        );

        if (provider === 's3') {
          return new S3StorageAdapter({
            region: config.getOrThrow<string>('storage.s3.region'),
            bucket: config.getOrThrow<string>('storage.s3.bucket'),
            maxUploadBytes,
            accessKeyId: config.get<string | undefined>(
              'storage.s3.accessKeyId',
            ),
            secretAccessKey: config.get<string | undefined>(
              'storage.s3.secretAccessKey',
            ),
            endpoint: config.get<string | undefined>('storage.s3.endpoint'),
            forcePathStyle: config.getOrThrow<boolean>(
              'storage.s3.forcePathStyle',
            ),
          });
        }

        if (provider === 'cloudinary') {
          return new CloudinaryStorageAdapter({
            cloudName: config.getOrThrow<string>(
              'storage.cloudinary.cloudName',
            ),
            apiKey: config.getOrThrow<string>('storage.cloudinary.apiKey'),
            apiSecret: config.getOrThrow<string>(
              'storage.cloudinary.apiSecret',
            ),
            maxUploadBytes,
          });
        }

        return new LocalStorageAdapter(
          config.getOrThrow<string>('storage.localDirectory'),
          maxUploadBytes,
        );
      },
    },
    {
      provide: StorageService,
      inject: [STORAGE_TOKENS.STORAGE, ConfigService],
      useFactory: (storage: StoragePort, config: ConfigService) =>
        new StorageService(
          storage,
          config.get<string | undefined>('storage.publicBaseUrl'),
        ),
    },
  ],
  exports: [StorageService, STORAGE_TOKENS.STORAGE],
})
export class StorageModule {}
