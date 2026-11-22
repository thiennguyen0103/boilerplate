import type {
  EmailSenderPort,
  SendEmailInput,
} from '../ports/email-sender.port';

export class EmailService {
  constructor(private readonly sender: EmailSenderPort) {}

  send(input: SendEmailInput): Promise<void> {
    return this.sender.send(input);
  }
}
