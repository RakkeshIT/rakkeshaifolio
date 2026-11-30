import nodemailer from "nodemailer";
import {
  WEBINAR_GROUP_LINK,
  WEBINAR_SOCIAL_LINKS,
} from "@/app/Data/webinarLinks";

export interface WebinarEmailDetails {
  title: string;
  date?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  duration?: string | null;
  locationType?: string | null;
  location?: string | null;
  venue?: string | null;
  speakerName?: string | null;
  speakerRole?: string | null;
  speakerLinkedIn?: string | null;
  speakerPortfolio?: string | null;
}

export interface SocialLinksConfig {
  youtube: string;
  portfolio: string;
  linkedin: string;
  instagram: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: "resend" | "smtp" | "none";
  skipped?: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailConfigStatus {
  configured: boolean;
  provider: "resend" | "smtp" | "none";
  fromAddress: string;
  defaultGroupLink: string;
  socialLinks: SocialLinksConfig;
}

export const DEFAULT_WEBINAR_GROUP_LINK = WEBINAR_GROUP_LINK;

export function getSocialLinks(overrides?: {
  portfolio?: string | null;
  linkedin?: string | null;
}): SocialLinksConfig {
  return {
    youtube: WEBINAR_SOCIAL_LINKS.youtube,
    portfolio: overrides?.portfolio?.trim() || WEBINAR_SOCIAL_LINKS.portfolio,
    linkedin: overrides?.linkedin?.trim() || WEBINAR_SOCIAL_LINKS.linkedin,
    instagram: WEBINAR_SOCIAL_LINKS.instagram,
  };
}

export function getEmailConfigStatus(): EmailConfigStatus {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    (smtpUser ? `Vairaa Coders <${smtpUser}>` : "Vairaa Coders <noreply@vairaacoders.local>");

  if (resendKey) {
    return {
      configured: true,
      provider: "resend",
      fromAddress,
      defaultGroupLink: DEFAULT_WEBINAR_GROUP_LINK,
      socialLinks: getSocialLinks(),
    };
  }

  if (smtpUser && smtpPass) {
    return {
      configured: true,
      provider: "smtp",
      fromAddress,
      defaultGroupLink: DEFAULT_WEBINAR_GROUP_LINK,
      socialLinks: getSocialLinks(),
    };
  }

  return {
    configured: false,
    provider: "none",
    fromAddress,
    defaultGroupLink: DEFAULT_WEBINAR_GROUP_LINK,
    socialLinks: getSocialLinks(),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHttpUrl(url: string | null | undefined): string {
  const trimmed = (url ?? "").trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

function formatDateDisplay(dateStr?: string | null): string {
  if (!dateStr) return "To be announced";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTimeToken(timeStr?: string | null): string {
  if (!timeStr) return "";
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return timeStr;
  const hour24 = Number(match[1]);
  const minute = match[2];
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

function formatTimeRange(webinar: WebinarEmailDetails): string {
  const start = formatTimeToken(webinar.startTime);
  const end = formatTimeToken(webinar.endTime);
  if (start && end) return `${start} - ${end} IST`;
  if (start) return `${start} IST`;
  return "Schedule will be shared in the group";
}

function formatDuration(duration?: string | null): string {
  if (!duration) return "1 Hour";
  const trimmed = duration.trim();
  if (/^\d+$/.test(trimmed)) {
    return `${trimmed} ${trimmed === "1" ? "Hour" : "Hours"}`;
  }
  return trimmed;
}

interface EmailTemplateShellInput {
  badgeText: string;
  badgeColor: string;
  headline: string;
  greeting: string;
  introParagraphs: string[];
  webinar: WebinarEmailDetails;
  groupLink: string;
  meetLink?: string;
  socialLinks: SocialLinksConfig;
  footerNote: string;
}

function renderWebinarEmailHtml(input: EmailTemplateShellInput): string {
  const {
    badgeText,
    badgeColor,
    headline,
    greeting,
    introParagraphs,
    webinar,
    groupLink,
    meetLink,
    socialLinks,
    footerNote,
  } = input;

  const safeGroupLink = sanitizeHttpUrl(groupLink);
  const safeMeetLink = meetLink ? sanitizeHttpUrl(meetLink) : "";
  const modeDisplay = [webinar.locationType || "Online", webinar.venue || webinar.location || "Google Meet"]
    .filter(Boolean)
    .join(" · ");

  const socialItems = [
    { label: "YouTube", url: sanitizeHttpUrl(socialLinks.youtube), bg: "#dc2626" },
    { label: "Portfolio", url: sanitizeHttpUrl(socialLinks.portfolio), bg: "#18181b" },
    { label: "LinkedIn", url: sanitizeHttpUrl(socialLinks.linkedin), bg: "#0a66c2" },
    { label: "Instagram", url: sanitizeHttpUrl(socialLinks.instagram), bg: "#db2777" },
  ];

  const introHtml = introParagraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#3f3f46;">${escapeHtml(paragraph)}</p>`
    )
    .join("");

  const meetSectionHtml = safeMeetLink
    ? `
      <div style="margin:22px 0;padding:18px 20px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;">
        <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#047857;">
          Live Session Joining Link
        </p>
        <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#065f46;">
          Join the live webinar directly using the Google Meet button below:
        </p>
        <a href="${escapeHtml(safeMeetLink)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background:#059669;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;">
          Join Google Meet Session
        </a>
        <p style="margin:12px 0 0 0;font-size:12px;color:#047857;word-break:break-all;">
          Direct link: <a href="${escapeHtml(safeMeetLink)}" style="color:#047857;text-decoration:underline;">${escapeHtml(safeMeetLink)}</a>
        </p>
      </div>
    `
    : "";

  const groupSectionHtml = `
    <div style="margin:22px 0;padding:18px 20px;background:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;">
      <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#18181b;">
        Webinar Community Group
      </p>
      <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#3f3f46;">
        Join the official webinar group for session updates, resources, and quick announcements:
      </p>
      <a href="${escapeHtml(safeGroupLink)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:11px 20px;background:#18181b;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;">
        Join Webinar Group
      </a>
      <p style="margin:10px 0 0 0;font-size:12px;color:#52525b;word-break:break-all;">
        Group URL: <a href="${escapeHtml(safeGroupLink)}" style="color:#18181b;text-decoration:underline;">${escapeHtml(safeGroupLink)}</a>
      </p>
    </div>
  `;

  const socialButtonsHtml = socialItems
    .map(
      (item) =>
        `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:4px 6px 4px 0;padding:8px 14px;background:${item.bg};color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;border-radius:6px;">${escapeHtml(item.label)}</a>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f5;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 20px 28px;background:#09090b;color:#ffffff;">
              <span style="display:inline-block;padding:5px 10px;border-radius:999px;background:${badgeColor};color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
                ${escapeHtml(badgeText)}
              </span>
              <h1 style="margin:14px 0 6px 0;font-size:22px;line-height:1.3;font-weight:700;color:#ffffff;">
                ${escapeHtml(headline)}
              </h1>
              <p style="margin:0;font-size:13px;color:#a1a1aa;">
                Hosted by ${escapeHtml(webinar.speakerName || "Rakkesh Kumar")} · Vairaa Coders
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 28px;">
              <p style="margin:0 0 12px 0;font-size:16px;font-weight:600;color:#09090b;">
                ${escapeHtml(greeting)}
              </p>
              ${introHtml}

              ${meetSectionHtml}

              <div style="margin:22px 0;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
                <div style="padding:12px 16px;background:#fafafa;border-bottom:1px solid #e4e4e7;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#52525b;">
                  Webinar Details
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;">
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;width:130px;border-bottom:1px solid #f4f4f5;">Session</td>
                    <td style="padding:10px 16px;color:#09090b;font-weight:600;border-bottom:1px solid #f4f4f5;">${escapeHtml(webinar.title)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;border-bottom:1px solid #f4f4f5;">Date</td>
                    <td style="padding:10px 16px;color:#18181b;border-bottom:1px solid #f4f4f5;">${escapeHtml(formatDateDisplay(webinar.date))}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;border-bottom:1px solid #f4f4f5;">Time</td>
                    <td style="padding:10px 16px;color:#18181b;border-bottom:1px solid #f4f4f5;">${escapeHtml(formatTimeRange(webinar))}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;border-bottom:1px solid #f4f4f5;">Duration</td>
                    <td style="padding:10px 16px;color:#18181b;border-bottom:1px solid #f4f4f5;">${escapeHtml(formatDuration(webinar.duration))}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;border-bottom:1px solid #f4f4f5;">Mode</td>
                    <td style="padding:10px 16px;color:#18181b;border-bottom:1px solid #f4f4f5;">${escapeHtml(modeDisplay)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px;color:#71717a;">Speaker</td>
                    <td style="padding:10px 16px;color:#18181b;">${escapeHtml(webinar.speakerName || "Rakkesh Kumar")}${webinar.speakerRole ? ` (${escapeHtml(webinar.speakerRole)})` : ""}</td>
                  </tr>
                </table>
              </div>

              ${groupSectionHtml}

              <div style="margin:24px 0 8px 0;padding-top:18px;border-top:1px solid #e4e4e7;">
                <p style="margin:0 0 10px 0;font-size:13px;font-weight:600;color:#18181b;">
                  Connect with Rakkesh Kumar &amp; Vairaa Coders
                </p>
                <div>${socialButtonsHtml}</div>
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:16px 28px;background:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.5;color:#71717a;">
              ${escapeHtml(footerNote)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderWebinarEmailText(input: {
  greeting: string;
  introParagraphs: string[];
  webinar: WebinarEmailDetails;
  groupLink: string;
  meetLink?: string;
  socialLinks: SocialLinksConfig;
}): string {
  const lines: string[] = [
    input.greeting,
    "",
    ...input.introParagraphs,
    "",
    "WEBINAR DETAILS",
    `Title: ${input.webinar.title}`,
    `Date: ${formatDateDisplay(input.webinar.date)}`,
    `Time: ${formatTimeRange(input.webinar)}`,
    `Duration: ${formatDuration(input.webinar.duration)}`,
    `Mode: ${input.webinar.locationType || "Online"} (${input.webinar.venue || input.webinar.location || "Google Meet"})`,
    `Speaker: ${input.webinar.speakerName || "Rakkesh Kumar"}`,
    "",
  ];

  if (input.meetLink) {
    lines.push(`Google Meet Link: ${input.meetLink}`, "");
  }

  lines.push(
    `Community Group Link: ${input.groupLink}`,
    "",
    "SOCIAL LINKS",
    `YouTube: ${input.socialLinks.youtube}`,
    `Portfolio: ${input.socialLinks.portfolio}`,
    `LinkedIn: ${input.socialLinks.linkedin}`,
    `Instagram: ${input.socialLinks.instagram}`,
    "",
    "Best regards,",
    "Rakkesh Kumar · Vairaa Coders"
  );

  return lines.join("\n");
}

async function sendEmailViaConfiguredProvider(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const status = getEmailConfigStatus();

  if (!status.configured) {
    return {
      sent: false,
      provider: "none",
      skipped: true,
      error:
        "Email credentials not configured yet (set SMTP_USER/SMTP_PASS or RESEND_API_KEY in .env).",
    };
  }

  if (status.provider === "resend") {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: status.fromAddress,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };

    if (!response.ok) {
      return {
        sent: false,
        provider: "resend",
        error: data.message || `Resend failed with status ${response.status}`,
      };
    }

    return {
      sent: true,
      provider: "resend",
      messageId: data.id,
    };
  }

  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT?.trim() || "465");
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });

  const info = await transporter.sendMail({
    from: status.fromAddress,
    to: params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });

  return {
    sent: true,
    provider: "smtp",
    messageId: info.messageId,
  };
}

export async function sendRegistrationConfirmationEmail(input: {
  recipientName: string;
  recipientEmail: string;
  webinar: WebinarEmailDetails;
  groupLink?: string;
}): Promise<EmailSendResult> {
  const groupLink = input.groupLink?.trim() || DEFAULT_WEBINAR_GROUP_LINK;
  const socialLinks = getSocialLinks({
    portfolio: input.webinar.speakerPortfolio,
    linkedin: input.webinar.speakerLinkedIn,
  });

  const greeting = `Hi ${input.recipientName},`;
  const introParagraphs = [
    `Your registration for "${input.webinar.title}" is confirmed! Thank you for reserving your seat.`,
    "Please join the webinar community group below so you don't miss session updates, resource kits, and the live joining link before we start.",
  ];

  const html = renderWebinarEmailHtml({
    badgeText: "Registration Successful",
    badgeColor: "#2563eb",
    headline: `You're Registered: ${input.webinar.title}`,
    greeting,
    introParagraphs,
    webinar: input.webinar,
    groupLink,
    socialLinks,
    footerNote:
      "You received this confirmation email because you registered for this webinar on Rakkesh Kumar's portfolio / Vairaa Coders.",
  });

  const text = renderWebinarEmailText({
    greeting,
    introParagraphs,
    webinar: input.webinar,
    groupLink,
    socialLinks,
  });

  return sendEmailViaConfiguredProvider({
    to: input.recipientEmail,
    subject: `Registration Confirmed: ${input.webinar.title}`,
    html,
    text,
  });
}

export function buildWebinarReminderEmail(input: {
  recipientName: string;
  webinar: WebinarEmailDetails;
  meetLink: string;
  groupLink?: string;
  subject?: string;
  customMessage?: string;
}): { subject: string; html: string; text: string } {
  const groupLink = input.groupLink?.trim() || DEFAULT_WEBINAR_GROUP_LINK;
  const socialLinks = getSocialLinks({
    portfolio: input.webinar.speakerPortfolio,
    linkedin: input.webinar.speakerLinkedIn,
  });

  const greeting = `Dear ${input.recipientName},`;
  const introParagraphs = [
    `This is a formal reminder that you are registered for the upcoming webinar "${input.webinar.title}".`,
    input.customMessage?.trim() ||
      "We look forward to seeing you live! Please join the Google Meet session 5 minutes early using the joining link below.",
  ];

  const subject =
    input.subject?.trim() ||
    `Reminder: ${input.webinar.title} — Google Meet Link Inside`;

  const html = renderWebinarEmailHtml({
    badgeText: "Webinar Reminder",
    badgeColor: "#059669",
    headline: input.webinar.title,
    greeting,
    introParagraphs,
    webinar: input.webinar,
    groupLink,
    meetLink: input.meetLink.trim(),
    socialLinks,
    footerNote:
      "Formal reminder sent by Rakkesh Kumar · Vairaa Coders Webinar Team. Please keep this joining link ready for the session.",
  });

  const text = renderWebinarEmailText({
    greeting,
    introParagraphs,
    webinar: input.webinar,
    groupLink,
    meetLink: input.meetLink.trim(),
    socialLinks,
  });

  return { subject, html, text };
}

export async function sendWebinarReminderEmail(input: {
  recipientName: string;
  recipientEmail: string;
  webinar: WebinarEmailDetails;
  meetLink: string;
  groupLink?: string;
  subject?: string;
  customMessage?: string;
}): Promise<EmailSendResult> {
  const { subject, html, text } = buildWebinarReminderEmail(input);

  return sendEmailViaConfiguredProvider({
    to: input.recipientEmail,
    subject,
    html,
    text,
  });
}
