import { createFileRoute } from "@tanstack/react-router";
import { Eyebrow, Section } from "@/components/ui-bits";
import { ContactForm } from "@/features/contact/components/contact-form";

const TITLE = "Contact — Let's talk about your AML process | CompliancePlus";
const DESCRIPTION =
  "Discuss AML onboarding frameworks, review backlogs, risk assessment redesign or process improvement with CompliancePlus.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="mt-4 text-3xl sm:text-[2.35rem]">Let's talk about your AML process.</h1>
          <p className="mt-6 text-ink-soft">
            Whether you are refining an existing onboarding framework, dealing with review backlogs,
            redesigning risk assessments or simply exploring whether parts of your AML process could
            work better, we would be happy to understand the challenge.
          </p>
          <p className="mt-6 border-l-2 border-primary pl-4 text-sm text-muted-foreground">
            Please do not submit confidential client information through this form.
          </p>
        </div>

        <ContactForm />
      </div>
    </Section>
  );
}
