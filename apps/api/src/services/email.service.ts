import { Resend } from 'resend';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export interface EmailService {
  sendNewEnquiryAlert(input: {
    enquiryId: string;
    name: string;
    phone: string;
    email?: string;
    service: string;
    quantity?: number;
    message: string;
  }): Promise<void>;
  sendOrderStatusEmail(input: {
    to: string;
    subject: string;
    heading: string;
    bodyText: string;
  }): Promise<void>;
}

let cachedResend: Resend | null = null;

function getResendClient(): Resend | null {
  if (!env.resendApiKey) return null;
  if (!cachedResend) {
    cachedResend = new Resend(env.resendApiKey);
  }
  return cachedResend;
}

async function safeSendEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  const client = getResendClient();
  if (!client || !params.to) {
    logger.info('Email notification skipped (RESEND_API_KEY or recipient not set)', {
      subject: params.subject,
    });
    return;
  }

  try {
    await client.emails.send({
      from: env.mailFrom,
      to: params.to,
      subject: params.subject,
      text: params.text,
    });
    logger.info('Email sent via Resend', { subject: params.subject, to: params.to });
  } catch (err) {
    logger.error('Failed to send email via Resend', {
      subject: params.subject,
      errorMessage: err instanceof Error ? err.message : 'Unknown email error',
    });
  }
}

export const resendEmailService: EmailService = {
  async sendNewEnquiryAlert(input): Promise<void> {
    if (!env.studioAlertEmail) return;
    await safeSendEmail({
      to: env.studioAlertEmail,
      subject: `[New Print Brief] ${input.service} — ${input.name}`,
      text: [
        `Enquiry ID: ${input.enquiryId}`,
        `Customer: ${input.name}`,
        `Phone: ${input.phone}`,
        `Email: ${input.email ?? 'N/A'}`,
        `Service: ${input.service}`,
        `Quantity: ${input.quantity ?? 'N/A'}`,
        ``,
        `Brief:`,
        input.message,
      ].join('\n'),
    });
  },

  async sendOrderStatusEmail(input): Promise<void> {
    await safeSendEmail({
      to: input.to,
      subject: input.subject,
      text: `${input.heading}\n\n${input.bodyText}\n\n— Shree Computers & Printers, Jaipur`,
    });
  },
};
