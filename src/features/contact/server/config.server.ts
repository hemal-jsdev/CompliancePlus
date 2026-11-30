import { z } from "zod";

const envSchema = z.object({
  SMTP_HOST: z.string().min(1).default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  CONTACT_TO_EMAIL: z.string().email(),
  CONTACT_FROM_EMAIL: z.string().email().optional(),
});

export type MailConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  to: string;
  from: string;
};

let cached: MailConfig | null | undefined;

function loadDotEnvForLocalDev() {
  if (process.env["NODE_ENV"] === "production" || process.env["SMTP_USER"]) return;
  try {
    process.loadEnvFile();
  } catch {
    return;
  }
}

export function getMailConfig(): MailConfig | null {
  if (cached !== undefined) return cached;

  loadDotEnvForLocalDev();
  const parsed = envSchema.safeParse({
    SMTP_HOST: process.env["SMTP_HOST"] || undefined,
    SMTP_PORT: process.env["SMTP_PORT"] || undefined,
    SMTP_USER: process.env["SMTP_USER"],
    SMTP_PASS: process.env["SMTP_PASS"],
    CONTACT_TO_EMAIL: process.env["CONTACT_TO_EMAIL"],
    CONTACT_FROM_EMAIL: process.env["CONTACT_FROM_EMAIL"] || undefined,
  });

  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    console.error(`[contact] Mail is not configured. Invalid or missing env: ${missing}`);
    cached = null;
    return cached;
  }

  const env = parsed.data;
  cached = {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS.replace(/\s+/g, ""),
    to: env.CONTACT_TO_EMAIL,
    from: env.CONTACT_FROM_EMAIL ?? env.SMTP_USER,
  };
  return cached;
}
