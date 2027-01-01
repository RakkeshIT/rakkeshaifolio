import { Mail, MessageCircle, Phone } from "lucide-react";
import { FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa6";
import { CourseContact as C } from "@/data/liveCourses";

const links = [
  { label: "WhatsApp", value: C.phone, href: C.whatsapp, icon: MessageCircle },
  { label: "Call", value: C.phone, href: C.phoneHref, icon: Phone },
  { label: "Email", value: C.email, href: `mailto:${C.email}`, icon: Mail },
  { label: "Instagram", value: "@vairaacoders", href: C.instagram, icon: FaInstagram },
  { label: "YouTube", value: "@VairaaCoders", href: C.youtube, icon: FaYoutube },
  { label: "LinkedIn", value: "rakkeshit", href: C.linkedin, icon: FaLinkedinIn },
];

export default function CourseContactSection() {
  return (
    <section aria-labelledby="course-contact-title" className="bg-white px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-8 rounded-3xl bg-indigo-950 p-6 text-white sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:items-center">
        <div>
          <h2 id="course-contact-title" className="text-3xl font-bold tracking-tight">Ask about a course</h2>
          <p className="mt-3 text-lg text-indigo-100">Message or call Rakkesh to choose a course and book your seat.</p>
        </div>
        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {links.map(({ label, value, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className="flex items-center gap-4 rounded-xl p-2.5 transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-white"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-indigo-700">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-indigo-200">{label}</span>
                  <span className="block font-semibold break-words">{value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
