import nodemailer from "nodemailer";
import { mailReady, type Env } from "../config/env.js";
import type { ContactMessage } from "../validators/contact.js";

export interface Mailer { send(m: ContactMessage): Promise<void> }

/** Returns null when SMTP is not configured, so the API can say so instead of failing. */
export function createMailer(env: Env): Mailer | null {
  if (!mailReady(env)) return null;
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_SECURE ?? env.SMTP_PORT === 465,
    ...(env.SMTP_USER ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } } : {}),
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
  });
  return {
    async send(m) {
      // Plain text only, and the visitor's address goes in Reply-To so SPF and DMARC still pass.
      await transport.sendMail({
        from: env.MAIL_FROM, to: env.MAIL_TO, replyTo: { name: m.name, address: m.email },
        subject: `[Portfolio] ${m.subject}`, text: `From: ${m.name} <${m.email}>\n\n${m.message}`,
      });
    },
  };
}
