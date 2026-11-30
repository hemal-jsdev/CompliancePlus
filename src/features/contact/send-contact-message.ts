import { createServerFn } from "@tanstack/react-start";
import { APP_ENV } from "@/lib/env";
import { contactSchema, toFieldErrors, type ContactResult } from "./schema";

const MIN_FILL_MS = 3_000;
const RATE_LIMIT = { limit: 3, windowMs: 10 * 60_000 };

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => data)
  .handler(async ({ data }): Promise<ContactResult> => {
    const [{ getRequestIP }, { checkRateLimit }, { sendContactEmail, MailNotConfiguredError }] =
      await Promise.all([
        import("@tanstack/react-start/server"),
        import("./server/rate-limit.server"),
        import("./server/mailer.server"),
      ]);

    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      return {
        ok: false,
        code: "validation",
        message: "Please check the highlighted fields and try again.",
        fieldErrors: toFieldErrors(parsed.error),
      };
    }
    const input = parsed.data;

    const tooFast = input.startedAt !== undefined && Date.now() - input.startedAt < MIN_FILL_MS;
    if (input.website || tooFast) return { ok: true };

    const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const limit = checkRateLimit(`contact:${ip}`, RATE_LIMIT);
    if (!limit.allowed) {
      const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      return {
        ok: false,
        code: "rate_limited",
        message: `You've sent several messages recently. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      };
    }

    try {
      await sendContactEmail(input, {
        receivedAt: new Date(),
        environment: APP_ENV,
      });
      return { ok: true };
    } catch (error) {
      console.error("[contact] Failed to send enquiry email:", error);
      if (error instanceof MailNotConfiguredError) {
        return {
          ok: false,
          code: "unavailable",
          message:
            "Our contact form is temporarily unavailable. Please try again shortly or email us directly.",
        };
      }
      return {
        ok: false,
        code: "failed",
        message: "We couldn't send your message just now. Please try again in a moment.",
      };
    }
  });
