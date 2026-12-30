import nodemailer from "nodemailer";
import {
  WEBINAR_GROUP_LINK,
  WEBINAR_SOCIAL_LINKS,
} from "@/data/webinarLinks";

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
  const modeDisplay = [
    webinar.locationType || "Online",
    webinar.venue || webinar.location || "Google Meet",
  ]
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
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;">
        <tr>
          <td class="card-pad" style="padding:18px 20px;">
            <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#047857;">
              Live Session Joining Link
            </p>
            <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#065f46;">
              Join the live webinar directly using the Google Meet button below:
            </p>
            <a href="${escapeHtml(safeMeetLink)}" target="_blank" rel="noopener noreferrer" class="cta-btn" style="display:inline-block;padding:12px 22px;background-color:#059669;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;text-align:center;">
              Join Google Meet Session
            </a>
            <p style="margin:12px 0 0 0;font-size:12px;line-height:1.5;color:#047857;word-break:break-word;overflow-wrap:anywhere;">
              Direct link: <a href="${escapeHtml(safeMeetLink)}" target="_blank" rel="noopener noreferrer" style="color:#047857;text-decoration:underline;word-break:break-all;">${escapeHtml(safeMeetLink)}</a>
            </p>
          </td>
        </tr>
      </table>
    `
    : "";

  const groupSectionHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;background-color:#f4f4f5;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td class="card-pad" style="padding:18px 20px;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#18181b;">
            Webinar Community Group
          </p>
          <p style="margin:0 0 14px 0;font-size:14px;line-height:1.5;color:#3f3f46;">
            Join the official webinar group for session updates, resources, and quick announcements:
          </p>
          <a href="${escapeHtml(safeGroupLink)}" target="_blank" rel="noopener noreferrer" class="cta-btn" style="display:inline-block;padding:12px 22px;background-color:#18181b;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;text-align:center;">
            Join Webinar Group
          </a>
          <p style="margin:12px 0 0 0;font-size:12px;line-height:1.5;color:#52525b;word-break:break-word;overflow-wrap:anywhere;">
            Group URL: <a href="${escapeHtml(safeGroupLink)}" target="_blank" rel="noopener noreferrer" style="color:#18181b;text-decoration:underline;word-break:break-all;">${escapeHtml(safeGroupLink)}</a>
          </p>
        </td>
      </tr>
    </table>
  `;

  const detailRows: Array<{ label: string; value: string; bold?: boolean }> = [
    { label: "Session", value: webinar.title, bold: true },
    { label: "Date", value: formatDateDisplay(webinar.date) },
    { label: "Time", value: formatTimeRange(webinar) },
    { label: "Duration", value: formatDuration(webinar.duration) },
    { label: "Mode", value: modeDisplay },
    {
      label: "Speaker",
      value: `${webinar.speakerName || "Rakkesh Kumar"}${webinar.speakerRole ? ` (${webinar.speakerRole})` : ""}`,
    },
  ];

  const detailsRowsHtml = detailRows
    .map((row, idx) => {
      const borderBottom =
        idx < detailRows.length - 1 ? "border-bottom:1px solid #f4f4f5;" : "";
      return `
        <tr>
          <td class="detail-row" style="padding:0;${borderBottom}">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td class="detail-label" valign="top" style="width:130px;padding:10px 16px;font-size:13px;color:#71717a;font-weight:500;">
                  ${escapeHtml(row.label)}
                </td>
                <td class="detail-value" valign="top" style="padding:10px 16px;font-size:14px;color:${row.bold ? "#09090b" : "#18181b"};font-weight:${row.bold ? "600" : "400"};line-height:1.45;word-break:break-word;">
                  ${escapeHtml(row.value)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `;
    })
    .join("");

  const socialButtonsHtml = socialItems
    .map(
      (item) => `
        <td class="social-cell" style="padding:4px;">
          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="social-btn" style="display:block;padding:10px 12px;background-color:${item.bg};color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;border-radius:8px;text-align:center;white-space:nowrap;">
            ${escapeHtml(item.label)}
          </a>
        </td>
      `
    )
    .join("");

  const preheaderText = safeMeetLink
    ? `Reminder & Google Meet link for ${webinar.title} (${formatDateDisplay(webinar.date)}).`
    : `Registration confirmed for ${webinar.title}. Group link and details inside.`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(headline)}</title>
  <style type="text/css">
    body, table, td, a {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
      border-collapse: collapse;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }
    @media only screen and (max-width: 600px) {
      .outer-pad {
        padding: 12px 8px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 12px !important;
      }
      .header-pad {
        padding: 22px 18px 18px 18px !important;
      }
      .body-pad {
        padding: 20px 18px !important;
      }
      .footer-pad {
        padding: 14px 18px !important;
      }
      .card-pad {
        padding: 16px !important;
      }
      .hero-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .cta-btn {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 13px 16px !important;
        text-align: center !important;
      }
      .detail-label,
      .detail-value {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }
      .detail-label {
        padding: 10px 14px 2px 14px !important;
        font-size: 11px !important;
        text-transform: uppercase !important;
        letter-spacing: 0.05em !important;
      }
      .detail-value {
        padding: 0 14px 10px 14px !important;
        font-size: 14px !important;
      }
      .social-table {
        width: 100% !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 50% !important;
        box-sizing: border-box !important;
        padding: 4px !important;
      }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(preheaderText)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;">
    <tr>
      <td align="center" class="outer-pad" style="padding:28px 12px;">
        <!--[if mso]>
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" align="center">
        <tr>
        <td>
        <![endif]-->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-container" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
          <tr>
            <td class="header-pad" style="padding:28px 28px 20px 28px;background-color:#09090b;color:#ffffff;">
              <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:${badgeColor};color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
                ${escapeHtml(badgeText)}
              </span>
              <h1 class="hero-title" style="margin:14px 0 6px 0;font-size:22px;line-height:1.3;font-weight:700;color:#ffffff;word-break:break-word;">
                ${escapeHtml(headline)}
              </h1>
              <p style="margin:0;font-size:13px;line-height:1.4;color:#a1a1aa;">
                Hosted by ${escapeHtml(webinar.speakerName || "Rakkesh Kumar")} · Vairaa Coders
              </p>
            </td>
          </tr>

          <tr>
            <td class="body-pad" style="padding:26px 28px;">
              <p style="margin:0 0 12px 0;font-size:16px;font-weight:600;color:#09090b;">
                ${escapeHtml(greeting)}
              </p>
              ${introHtml}

              ${meetSectionHtml}

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
                <tr>
                  <td style="padding:12px 16px;background-color:#fafafa;border-bottom:1px solid #e4e4e7;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#52525b;">
                    Webinar Details
                  </td>
                </tr>
                ${detailsRowsHtml}
              </table>

              ${groupSectionHtml}

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:22px 0 4px 0;border-top:1px solid #e4e4e7;">
                <tr>
                  <td style="padding-top:18px;">
                    <p style="margin:0 0 10px 0;font-size:13px;font-weight:600;color:#18181b;">
                      Connect with Rakkesh Kumar &amp; Vairaa Coders
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="social-table">
                      <tr>
                        ${socialButtonsHtml}
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="footer-pad" style="padding:16px 28px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.5;color:#71717a;">
              ${escapeHtml(footerNote)}
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td>
        </tr>
        </table>
        <![endif]-->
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
  replyTo?: string;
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
        reply_to: params.replyTo,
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
    replyTo: params.replyTo,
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

/** Emails a contact form message to the site owner. Replying to it answers the visitor. */
export async function sendContactMessage(input: {
  email: string;
  message: string;
}): Promise<EmailSendResult> {
  const owner =
    process.env.ADMIN_EMAIL?.trim() || process.env.SMTP_USER?.trim();
  if (!owner) {
    return {
      sent: false,
      provider: "none",
      skipped: true,
      error: "ADMIN_EMAIL is not set.",
    };
  }

  return sendEmailViaConfiguredProvider({
    to: owner,
    replyTo: input.email,
    subject: `Portfolio message from ${input.email}`,
    text: `From: ${input.email}\n\n${input.message}`,
    html: `<p><strong>From:</strong> ${escapeHtml(input.email)}</p><p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>`,
  });
}
