import nodemailer, { type Transporter } from "nodemailer";
import type { ContactInput } from "../schema";
import { getMailConfig, type MailConfig } from "./config.server";
import {
  buildHtml,
  buildSubject,
  buildText,
  singleLine,
  type ContactMeta,
} from "./email-template.server";

let transporter: Transporter | undefined;

function getTransporter(config: MailConfig): Transporter {
  transporter ??= nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    pool: true,
    maxConnections: 2,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return transporter;
}

export class MailNotConfiguredError extends Error {
  constructor() {
    super("Mail transport is not configured");
  }
}

export async function sendContactEmail(input: ContactInput, meta: ContactMeta): Promise<void> {
  const config = getMailConfig();
  if (!config) throw new MailNotConfiguredError();

  await getTransporter(config).sendMail({
    from: { name: "CompliancePlus Website", address: config.from },
    to: config.to,
    replyTo: { name: singleLine(input.name), address: singleLine(input.email) },
    subject: buildSubject(input, meta.environment),
    text: buildText(input, meta),
    html: buildHtml(input, meta),
  });
}
