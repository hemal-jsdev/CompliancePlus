import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CONTACT_LIMITS,
  CONTACT_METHODS,
  contactSchema,
  toFieldErrors,
  type ContactFieldErrors,
} from "../schema";
import { sendContactMessage } from "../send-contact-message";

const fieldClass =
  "mt-2 w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm text-ink placeholder:text-muted-foreground focus:border-primary focus:outline-none";

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export function ContactForm() {
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const form = e.currentTarget;
    const fd = new FormData(form);

    const parsed = contactSchema.safeParse({
      name: str(fd, "name"),
      organisation: str(fd, "organisation"),
      role: str(fd, "role"),
      email: str(fd, "email"),
      message: str(fd, "message"),
      contactMethod: str(fd, "contactMethod"),
      website: str(fd, "website"),
      startedAt: startedAt.current,
    });

    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await sendContactMessage({ data: parsed.data });
      if (result.ok) {
        form.reset();
        startedAt.current = Date.now();
        toast.success("Thank you — your enquiry has been sent.", {
          description: "We will reply using your preferred contact method.",
        });
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error("Your message was not sent", { description: result.message });
      }
    } catch {
      toast.error("Your message was not sent", {
        description: "We couldn't reach the server. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border-t border-border-strong pt-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium text-ink">
            Name
          </label>
          <input id="name" name="name" maxLength={CONTACT_LIMITS.name} className={fieldClass} />
          {errors.name && <p className="mt-1 text-xs text-primary">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="organisation" className="text-sm font-medium text-ink">
            Organisation
          </label>
          <input
            id="organisation"
            name="organisation"
            maxLength={CONTACT_LIMITS.organisation}
            className={fieldClass}
          />
          {errors.organisation && (
            <p className="mt-1 text-xs text-primary">{errors.organisation}</p>
          )}
        </div>
        <div>
          <label htmlFor="role" className="text-sm font-medium text-ink">
            Role <span className="text-muted-foreground">(optional)</span>
          </label>
          <input id="role" name="role" maxLength={CONTACT_LIMITS.role} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium text-ink">
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            maxLength={CONTACT_LIMITS.email}
            className={fieldClass}
          />
          {errors.email && <p className="mt-1 text-xs text-primary">{errors.email}</p>}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="message" className="text-sm font-medium text-ink">
          What would you like to discuss?
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={CONTACT_LIMITS.message}
          className={fieldClass}
        />
        {errors.message && <p className="mt-1 text-xs text-primary">{errors.message}</p>}
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">Preferred contact method</legend>
        <div className="mt-3 flex flex-wrap gap-5 text-sm text-ink-soft">
          {CONTACT_METHODS.map((opt, i) => (
            <label key={opt.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="contactMethod"
                value={opt.value}
                defaultChecked={i === 0}
                className="accent-primary"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-dark disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? "Sending…" : "Start a Conversation"}
      </button>
    </form>
  );
}
