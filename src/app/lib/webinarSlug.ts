import { Details } from "@/app/components/pages/Webinars/Data/Details";

export type WebinarItem = (typeof Details)[number];

export function slugifyWebinarTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getWebinarSlug(webinar: { title: string }): string {
  return slugifyWebinarTitle(webinar.title);
}

export function getWebinarBySlug(slug: string): WebinarItem | undefined {
  const normalized = decodeURIComponent(slug).toLowerCase().trim();
  return Details.find(
    (w) => getWebinarSlug(w) === normalized || w.id.toLowerCase() === normalized
  );
}

export function getWebinarRegistrationTarget(webinar: {
  title: string;
  status?: string;
  registration_link?: string;
}): { href: string; isExternal: boolean } | null {
  const raw = (webinar.registration_link ?? "").trim();

  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return { href: raw, isExternal: true };
  }

  if (raw.startsWith("/")) {
    return { href: raw, isExternal: false };
  }

  // When registration_link is empty (or placeholder text like "Register now")
  // for an upcoming webinar, route to the built-in slug registration page.
  if ((webinar.status ?? "").toLowerCase() === "upcoming") {
    return {
      href: `/webinar/register/${getWebinarSlug(webinar)}`,
      isExternal: false,
    };
  }

  return null;
}

export function getAllWebinarTitles(): string[] {
  return Details.map((w) => w.title);
}
