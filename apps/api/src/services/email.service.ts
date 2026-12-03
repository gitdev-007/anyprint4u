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
    source?: string;
  }): Promise<void>;
  sendEnquiryConfirmation(input: {
    to: string;
    enquiryId: string;
    name: string;
    service: string;
    quantity?: number;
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function safeSendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}): Promise<void> {
  const client = getResendClient();
  if (!client || !params.to) {
    logger.info('Email notification skipped (RESEND_API_KEY or recipient not set)', {
      subject: params.subject,
    });
    return;
  }

  try {
    const { data, error } = await client.emails.send({
      from: env.mailFrom,
      to: params.to,
      subject: params.subject,
      text: params.text,
      ...(params.html ? { html: params.html } : {}),
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
    });

    if (error) {
      logger.error('Resend API rejected email', {
        subject: params.subject,
        to: params.to,
        errorName: error.name,
        errorMessage: error.message,
      });
      return;
    }

    logger.info('Email sent via Resend', {
      subject: params.subject,
      to: params.to,
      emailId: data?.id,
    });
  } catch (err) {
    logger.error('Failed to send email via Resend', {
      subject: params.subject,
      errorMessage: err instanceof Error ? err.message : 'Unknown email error',
    });
  }
}

export const resendEmailService: EmailService = {
  async sendNewEnquiryAlert(input): Promise<void> {
    if (!env.studioAlertEmail) {
      logger.info('Studio enquiry alert skipped (STUDIO_ALERT_EMAIL not set)', {
        enquiryId: input.enquiryId,
      });
      return;
    }

    const quantityText = input.quantity !== undefined ? String(input.quantity) : 'N/A';
    const emailText = input.email ?? 'N/A';
    const sourceText = input.source ?? 'Shree Computers & Printers Website';

    await safeSendEmail({
      to: env.studioAlertEmail,
      ...(input.email ? { replyTo: input.email } : {}),
      subject: `[New Print Brief] ${input.service} — ${input.name}`,
      text: [
        `Enquiry ID: ${input.enquiryId}`,
        `Customer: ${input.name}`,
        `Phone: ${input.phone}`,
        `Email: ${emailText}`,
        `Service: ${input.service}`,
        `Quantity: ${quantityText}`,
        `Source: ${sourceText}`,
        ``,
        `Brief:`,
        input.message,
      ].join('\n'),
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#141414;">
          <h2 style="margin:0 0 12px;">New Print Brief Received</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
            <tr><td style="padding:6px 0;color:#666;width:120px;">Enquiry ID</td><td style="padding:6px 0;font-family:monospace;">${escapeHtml(input.enquiryId)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Customer</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(input.name)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Phone</td><td style="padding:6px 0;">${escapeHtml(input.phone)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Email</td><td style="padding:6px 0;">${escapeHtml(emailText)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Service</td><td style="padding:6px 0;">${escapeHtml(input.service)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Quantity</td><td style="padding:6px 0;">${escapeHtml(quantityText)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Source</td><td style="padding:6px 0;">${escapeHtml(sourceText)}</td></tr>
          </table>
          <div style="padding:12px 14px;background:#f7f5f0;border-left:3px solid #ff5a36;white-space:pre-wrap;font-size:14px;">${escapeHtml(input.message)}</div>
        </div>
      `.trim(),
    });
  },

  async sendEnquiryConfirmation(input): Promise<void> {
    const quantityText = input.quantity !== undefined ? String(input.quantity) : 'As specified';

    await safeSendEmail({
      to: input.to,
      ...(env.studioAlertEmail ? { replyTo: env.studioAlertEmail } : {}),
      subject: `We received your print brief — ${input.service}`,
      text: [
        `Hi ${input.name},`,
        ``,
        `Thank you for reaching out to Shree Computers & Printers, Jaipur.`,
        `We have received your enquiry and our studio team will review your requirements and get back to you shortly.`,
        ``,
        `Enquiry Reference: ${input.enquiryId}`,
        `Service: ${input.service}`,
        `Quantity: ${quantityText}`,
        ``,
        `— Shree Computers & Printers, Jaipur`,
      ].join('\n'),
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#141414;">
          <h2 style="margin:0 0 12px;">We received your print brief</h2>
          <p style="font-size:14px;line-height:1.6;">Hi ${escapeHtml(input.name)},</p>
          <p style="font-size:14px;line-height:1.6;">Thank you for reaching out to <strong>Shree Computers &amp; Printers, Jaipur</strong>. Our studio team has received your enquiry and will get back to you shortly with pricing and production details.</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;background:#f7f5f0;">
            <tr><td style="padding:8px 12px;color:#666;width:140px;">Reference ID</td><td style="padding:8px 12px;font-family:monospace;">${escapeHtml(input.enquiryId)}</td></tr>
            <tr><td style="padding:8px 12px;color:#666;">Service</td><td style="padding:8px 12px;">${escapeHtml(input.service)}</td></tr>
            <tr><td style="padding:8px 12px;color:#666;">Quantity</td><td style="padding:8px 12px;">${escapeHtml(quantityText)}</td></tr>
          </table>
          <p style="font-size:13px;color:#666;">— Shree Computers &amp; Printers, Jaipur</p>
        </div>
      `.trim(),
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
