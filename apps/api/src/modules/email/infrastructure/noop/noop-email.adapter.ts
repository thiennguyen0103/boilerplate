import { Logger } from '@nestjs/common';

import type {
  EmailSenderPort,
  SendEmailInput,
} from '../../application/ports/email-sender.port';

export class NoopEmailAdapter implements EmailSenderPort {
  private readonly logger = new Logger(NoopEmailAdapter.name);

  async send(input: SendEmailInput): Promise<void> {
    this.logger.log(
      `EMAIL_ENABLED=false; skipped send to=${input.to} subject=${input.subject}`,
    );
  }
}
