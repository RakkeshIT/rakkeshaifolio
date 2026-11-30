import Link from "next/link";
import RegistrationForm, {
  type WebinarRegistrationMeta,
} from "@/app/components/pages/Webinars/RegistrationForm";
import { getWebinarBySlug, getWebinarSlug } from "@/app/lib/webinarSlug";
import { prisma } from "@/app/lib/prisma";

function extractImageSrc(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "src" in value) {
    const src = (value as { src?: unknown }).src;
    return typeof src === "string" ? src : null;
  }
  return null;
}

export default async function WebinarRegisterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const staticWebinar = getWebinarBySlug(slug);

  let webinarMeta: WebinarRegistrationMeta | null = null;

  if (staticWebinar) {
    webinarMeta = {
      id: staticWebinar.id,
      slug: getWebinarSlug(staticWebinar),
      title: staticWebinar.title,
      shortDescription: staticWebinar.short_description,
      date: staticWebinar.date,
      startTime: staticWebinar.start_time,
      endTime: staticWebinar.end_time,
      duration: staticWebinar.duration,
      location: staticWebinar.location || staticWebinar.venue || "Online",
      speakerName: staticWebinar.speaker_name,
      speakerRole: staticWebinar.speaker_role,
      status: staticWebinar.status,
      cost:
        ("fees" in staticWebinar && staticWebinar.fees) ||
        ("webinar_cost" in staticWebinar && staticWebinar.webinar_cost) ||
        "Free",
      posterSrc:
        extractImageSrc(staticWebinar.poster) ||
        extractImageSrc(staticWebinar.cover_image),
    };
  } else {
    const dbWebinar = await prisma.webinar.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    });

    if (dbWebinar) {
      webinarMeta = {
        id: dbWebinar.id,
        slug: dbWebinar.slug || getWebinarSlug({ title: dbWebinar.title }),
        title: dbWebinar.title,
        shortDescription: dbWebinar.shortDescription || "",
        date: dbWebinar.date || "TBA",
        startTime: dbWebinar.startTime || "TBA",
        endTime: dbWebinar.endTime || "",
        duration: dbWebinar.duration || "",
        location: dbWebinar.location || dbWebinar.venue || "Online",
        speakerName: dbWebinar.speakerName || "Rakkesh Kumar",
        speakerRole: dbWebinar.speakerRole || "",
        status: dbWebinar.status,
        cost: dbWebinar.fees || "Free",
        posterSrc: dbWebinar.poster || dbWebinar.coverImage || null,
      };
    }
  }

  if (!webinarMeta) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-semibold text-zinc-950">
            Webinar Not Found
          </h1>
          <p className="text-sm text-zinc-600">
            The registration link you opened does not match an active webinar.
          </p>
          <Link
            href="/webinar"
            className="inline-block px-4 py-2 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition"
          >
            View All Webinars
          </Link>
        </div>
      </div>
    );
  }

  return <RegistrationForm webinar={webinarMeta} />;
}
