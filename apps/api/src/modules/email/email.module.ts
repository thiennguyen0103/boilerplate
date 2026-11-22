import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { EmailSenderPort } from './application/ports/email-sender.port';
import { EmailService } from './application/services/email.service';
import { NoopEmailAdapter } from './infrastructure/noop/noop-email.adapter';
import { SmtpEmailAdapter } from './infrastructure/smtp/smtp-email.adapter';
import { EMAIL_TOKENS } from './email.tokens';

@Global()
@Module({
  providers: [
    {
      provide: EMAIL_TOKENS.EMAIL_SENDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): EmailSenderPort => {
        const enabled = config.getOrThrow<boolean>('email.enabled');

        if (!enabled) {
          return new NoopEmailAdapter();
        }

        return new SmtpEmailAdapter({
          from: config.getOrThrow<string>('email.from'),
          host: config.getOrThrow<string>('email.smtp.host'),
          port: config.getOrThrow<number>('email.smtp.port'),
          user: config.getOrThrow<string>('email.smtp.user'),
          password: config.getOrThrow<string>('email.smtp.password'),
          secure: config.getOrThrow<boolean>('email.smtp.secure'),
        });
      },
    },
    {
      provide: EmailService,
      inject: [EMAIL_TOKENS.EMAIL_SENDER],
      useFactory: (sender: EmailSenderPort) => new EmailService(sender),
    },
  ],
  exports: [EmailService, EMAIL_TOKENS.EMAIL_SENDER],
})
export class EmailModule {}
