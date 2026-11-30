import { CONTACT_METHODS, type ContactInput } from "../schema";

const BRAND_RED = "#c0392b";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function singleLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ").trim();
}

function methodLabel(value: ContactInput["contactMethod"]) {
  return CONTACT_METHODS.find((m) => m.value === value)?.label ?? value;
}

const istFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export function formatIst(date: Date): string {
  return `${istFormatter.format(date).replace(",", "")} IST`;
}

export type ContactMeta = { receivedAt: Date; environment: string };

export function buildSubject(input: ContactInput, environment: string): string {
  const prefix = environment === "production" ? "" : `[${environment.toUpperCase()}] `;
  const subject = `${prefix}New enquiry — ${singleLine(input.name)} (${singleLine(input.organisation)})`;
  return subject.slice(0, 200);
}

export function buildText(input: ContactInput, meta: ContactMeta): string {
  return [
    "New enquiry from the CompliancePlus website",
    "",
    `Name:          ${singleLine(input.name)}`,
    `Organisation:  ${singleLine(input.organisation)}`,
    `Role:          ${input.role ? singleLine(input.role) : "—"}`,
    `Email:         ${singleLine(input.email)}`,
    `Preferred:     ${methodLabel(input.contactMethod)}`,
    "",
    "Message:",
    input.message,
    "",
    "—",
    `Received ${formatIst(meta.receivedAt)}`,
    "Reply to this email to respond directly to the sender.",
  ].join("\n");
}

export function buildHtml(input: ContactInput, meta: ContactMeta): string {
  const row = (label: string, value: string) => `
    <tr>
      <td class="label" style="padding:8px 16px 8px 0;color:#6b6b6b;font-size:13px;vertical-align:top;width:130px">${label}</td>
      <td class="value" style="padding:8px 0;color:#1a1a1a;font-size:14px;word-break:break-word;overflow-wrap:anywhere">${value}</td>
    </tr>`;

  const email = escapeHtml(singleLine(input.email));
  const message = escapeHtml(input.message).replace(/\r?\n/g, "<br>");

  return `<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <style>
      body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
      @media only screen and (max-width: 480px) {
        .outer { padding: 12px !important; }
        .px { padding-left: 18px !important; padding-right: 18px !important; }
        .label, .value { display: block !important; width: 100% !important; padding-right: 0 !important; }
        .label { padding-bottom: 0 !important; }
        .value { padding-top: 2px !important; }
        .title { font-size: 20px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f6f3f2;font-family:Arial,Helvetica,sans-serif">
    <div class="outer" style="padding:24px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e6dfdc">
      <tr><td style="height:4px;background:${BRAND_RED};font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td class="px" style="padding:28px 32px 8px">
        <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b">CompliancePlus website</p>
        <h1 class="title" style="margin:8px 0 0;font-size:22px;color:${BRAND_RED};font-family:Georgia,serif">New enquiry</h1>
      </td></tr>
      <tr><td class="px" style="padding:8px 32px">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-top:1px solid #e6dfdc;margin-top:8px">
          ${row("Name", escapeHtml(singleLine(input.name)))}
          ${row("Organisation", escapeHtml(singleLine(input.organisation)))}
          ${row("Role", input.role ? escapeHtml(singleLine(input.role)) : "—")}
          ${row("Email", `<a href="mailto:${email}" style="color:${BRAND_RED}">${email}</a>`)}
          ${row("Preferred contact", methodLabel(input.contactMethod))}
        </table>
      </td></tr>
      <tr><td class="px" style="padding:8px 32px 24px">
        <p style="margin:16px 0 8px;font-size:13px;color:#6b6b6b">Message</p>
        <div style="padding:16px;background:#faf7f6;border-left:3px solid ${BRAND_RED};font-size:14px;line-height:1.6;color:#1a1a1a;word-break:break-word;overflow-wrap:anywhere">${message}</div>
      </td></tr>
      <tr><td class="px" style="padding:16px 32px;border-top:1px solid #e6dfdc;font-size:12px;color:#8a8a8a;word-break:break-word">
        Received ${escapeHtml(formatIst(meta.receivedAt))}<br>
        Reply to this email to respond directly to the sender.
      </td></tr>
    </table>
    </div>
  </body>
</html>`;
}
