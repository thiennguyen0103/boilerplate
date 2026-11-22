import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';

import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { AllExceptionsFilter } from './logging/all-exceptions.filter';
import {
  createPinoParams,
  type LoggerRuntimeConfig,
} from './logging/logger-config';
import type { NestLogLevel } from './logging/map-log-level';
import { AuthModule } from './modules/auth/auth.module';
import { AuthorizationModule } from './modules/authorization/authorization.module';
import { EmailModule } from './modules/email/email.module';
import { HealthModule } from './modules/health/health.module';
import { StorageModule } from './modules/storage/storage.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule,
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const runtime: LoggerRuntimeConfig = {
          level: config.getOrThrow<NestLogLevel>('logging.level'),
          pretty: config.getOrThrow<boolean>('logging.pretty'),
          apiPrefix: config.getOrThrow<string>('app.prefix'),
        };

        return createPinoParams(runtime);
      },
    }),
    DatabaseModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.getOrThrow<number>('rateLimit.ttl'),
          limit: config.getOrThrow<number>('rateLimit.limit'),
        },
      ],
    }),
    StorageModule,
    EmailModule,
    HealthModule,
    UsersModule,
    AuthorizationModule,
    AuthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
