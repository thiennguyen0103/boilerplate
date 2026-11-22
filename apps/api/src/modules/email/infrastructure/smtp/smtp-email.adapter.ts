import nodemailer, { type Transporter } from 'nodemailer';

import type {
  EmailSenderPort,
  SendEmailInput,
} from '../../application/ports/email-sender.port';

export interface SmtpEmailAdapterOptions {
  from: string;
  host: string;
  port: number;
  user: string;
  password: string;
  secure: boolean;
}

export class SmtpEmailAdapter implements EmailSenderPort {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(options: SmtpEmailAdapterOptions) {
    this.from = options.from;
    this.transporter = nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: options.secure,
      auth: {
        user: options.user,
        pass: options.password,
      },
    });
  }

  async send(input: SendEmailInput): Promise<void> {
    await this.transporter.sendMail({
      from: this.from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  }
}
