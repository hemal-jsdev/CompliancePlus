import { z } from "zod";

export const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "call", label: "Call" },
  { value: "either", label: "Either" },
] as const;

export const CONTACT_LIMITS = {
  name: 100,
  organisation: 120,
  role: 120,
  email: 255,
  message: 1500,
} as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(CONTACT_LIMITS.name),
  organisation: z
    .string()
    .trim()
    .min(1, "Please enter your organisation")
    .max(CONTACT_LIMITS.organisation),
  role: z.string().trim().max(CONTACT_LIMITS.role).optional(),
  email: z.string().trim().email("Please enter a valid work email").max(CONTACT_LIMITS.email),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more about what you'd like to discuss")
    .max(CONTACT_LIMITS.message),
  contactMethod: z.enum(["email", "call", "either"]),
  website: z.string().max(200).optional(),
  startedAt: z.number().int().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = Exclude<keyof ContactInput, "website" | "startedAt">;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      code: "validation" | "rate_limited" | "unavailable" | "failed";
      message: string;
      fieldErrors?: ContactFieldErrors;
    };

export function toFieldErrors(error: z.ZodError): ContactFieldErrors {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out as ContactFieldErrors;
}
