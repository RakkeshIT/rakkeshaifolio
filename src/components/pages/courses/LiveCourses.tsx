import Image, { type StaticImageData } from "next/image";
import { Briefcase, CalendarDays, Check, ChevronDown, FileText, GraduationCap, MessageCircle } from "lucide-react";
import MongoDB from "@/assets/skills/MongoDB.svg";
import Next from "@/assets/skills/Next.js.svg";
import Node from "@/assets/skills/Node.js.svg";
import ReactLogo from "@/assets/skills/React.svg";
import Tailwind from "@/assets/skills/Tailwindcss.svg";
import TypeScript from "@/assets/skills/TypeScript.svg";
import { LiveCourses as courses, rupees, whatsappFor, type LiveCourseKey } from "@/data/liveCourses";
import CourseScene from "./CourseScene";
import type { SceneColors } from "./courseScenes";

type Cover = { background: string; colors: SceneColors; logos?: { name: string; src: StaticImageData }[]; topics?: string[] };

const covers: Record<LiveCourseKey, Cover> = {
  fullstack: {
    background: "bg-linear-to-br from-[#e4e6ff] to-[#b9b6ff]",
    colors: { light: "#c4c8ff", main: "#5b4df0", deep: "#2c1a91", accent: "#ffab2e", ink: "#1e1b4b" },
    logos: [{ name: "React", src: ReactLogo }, { name: "Node.js", src: Node }, { name: "MongoDB", src: MongoDB }, { name: "Next.js", src: Next }],
  },
  saas: {
    background: "bg-linear-to-br from-[#ffe3ec] to-[#ffb3c9]",
    colors: { light: "#ffc2d4", main: "#e11d62", deep: "#7f1239", accent: "#ffab2e", ink: "#3b0a1e" },
    logos: [{ name: "Next.js", src: Next }, { name: "React", src: ReactLogo }, { name: "TypeScript", src: TypeScript }, { name: "Tailwind CSS", src: Tailwind }],
  },
  agents: {
    background: "bg-linear-to-br from-[#d3f8ec] to-[#8fe3cd]",
    colors: { light: "#a7ecd9", main: "#0d9488", deep: "#115e59", accent: "#ffab2e", ink: "#0b2f2c" },
    topics: ["Tool calling", "RAG", "MCP", "n8n"],
  },
  react: {
    background: "bg-linear-to-br from-[#dbf4ff] to-[#9bdcf8]",
    colors: { light: "#a5e2fb", main: "#0c93d1", deep: "#0a4f7d", accent: "#ff7a45", ink: "#0b2a42" },
    logos: [{ name: "React", src: ReactLogo }, { name: "TypeScript", src: TypeScript }, { name: "Tailwind CSS", src: Tailwind }],
  },
  jobsearch: {
    background: "bg-linear-to-br from-[#ffeed2] to-[#ffc98a]",
    colors: { light: "#ffd9a3", main: "#e8590c", deep: "#8a2f06", accent: "#4f46e5", ink: "#3b1a08" },
    topics: ["Resume", "LinkedIn", "HR round"],
  },
};

const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-indigo-600";

export default function LiveCourses() {
  return (
    <section id="live-courses" aria-labelledby="live-courses-title" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="live-courses-title" className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Live courses</h2>
        <p className="mt-3 text-lg text-gray-600">Open for joining now. One fee covers everything in the course.</p>

        <div className="mt-10 grid items-start gap-6 md:grid-cols-2">
          {courses.map((c, i) => {
            const cover = covers[c.key];
            // The first course is the widest card: picture on the left, details on the right
            const wide = i === 0;
            return (
              <article key={c.id} id={c.id} data-scene-area className={`scroll-mt-24 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-indigo-950/10 ${wide ? "md:col-span-2 md:grid md:grid-cols-2" : ""}`}>
                <div className={`relative h-64 sm:h-72 ${wide ? "md:h-auto" : ""} ${cover.background}`}>
                  <CourseScene kind={c.key} colors={cover.colors} />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-900">
                    <span className="size-2 rounded-full bg-green-600" /> Live now
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="text-xl leading-snug font-bold text-gray-900">{c.title}</h3>
                  <p className="mt-2 text-gray-600 md:max-lg:min-h-18 lg:min-h-12">{c.tagline}</p>

                  <ul aria-label="You will use" className="mt-4 flex h-10 items-center gap-2">
                    {cover.logos?.map((logo) => (
                      <li key={logo.name} title={logo.name} className="grid size-10 place-items-center rounded-xl border border-gray-200">
                        <Image src={logo.src} alt={logo.name} width={22} height={22} className="size-5.5 object-contain" />
                      </li>
                    ))}
                    {cover.topics?.map((topic) => (
                      <li key={topic} className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700">{topic}</li>
                    ))}
                  </ul>

                  <p className="mt-5 flex flex-wrap items-baseline gap-x-2.5">
                    <span className="text-3xl font-bold tracking-tight text-gray-900">{rupees(c.price)}</span>
                    {c.oldPrice && (
                      <>
                        <span className="sr-only">Regular price</span>
                        <s className="text-gray-500">{rupees(c.oldPrice)}</s>
                        <span className="text-sm font-semibold text-green-700">Launch offer</span>
                      </>
                    )}
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-gray-200 pt-5 text-[15px]">
                    <div className="flex gap-3">
                      <CalendarDays size={19} className="mt-0.5 shrink-0 text-indigo-600" aria-hidden="true" />
                      <dt className="sr-only">Duration</dt>
                      <dd className="text-gray-900">{c.duration} of classes, 1 hour daily</dd>
                    </div>
                    {c.support && (
                      <div className="flex gap-3">
                        <Briefcase size={19} className="mt-0.5 shrink-0 text-indigo-600" aria-hidden="true" />
                        <dt className="sr-only">Job support</dt>
                        <dd className="text-gray-900">{c.support}</dd>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <GraduationCap size={19} className="mt-0.5 shrink-0 text-indigo-600" aria-hidden="true" />
                      <dt className="sr-only">Level</dt>
                      <dd className="text-gray-900">{c.needs ? `${c.level}. ${c.needs}.` : c.level}</dd>
                    </div>
                  </dl>

                  <ul className={`mt-5 space-y-2 text-[15px] text-gray-700 ${wide ? "" : "md:min-h-28"}`}>
                    {c.includes.slice(1).map((item) => (
                      <li key={item} className="flex gap-3">
                        <Check size={19} className="mt-0.5 shrink-0 text-green-700" aria-hidden="true" /> {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 grid gap-2.5">
                    <a href={whatsappFor(c.title)} target="_blank" rel="noopener noreferrer" aria-label={`Join ${c.title} on WhatsApp`} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 font-semibold text-white transition-colors hover:bg-indigo-700 ${focus}`}>
                      <MessageCircle size={18} aria-hidden="true" /> Join on WhatsApp
                    </a>
                    <a href={c.syllabusUrl} target="_blank" rel="noopener noreferrer" aria-label={`Full syllabus of ${c.title}`} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gray-300 px-5 font-semibold text-gray-900 transition-colors hover:border-indigo-600 hover:text-indigo-600 ${focus}`}>
                      <FileText size={18} aria-hidden="true" /> Full syllabus
                    </a>
                  </div>
                </div>

                <details className={`group border-t border-gray-200 ${wide ? "md:col-span-2" : ""}`}>
                  <summary className={`flex min-h-14 cursor-pointer list-none items-center justify-between px-5 font-semibold text-gray-900 hover:bg-gray-50 sm:px-6 [&::-webkit-details-marker]:hidden ${focus}`}>
                    What you will learn
                    <ChevronDown size={20} className="text-gray-500 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <ol className={`px-5 pt-1 pb-6 text-[15px] sm:px-6 ${wide ? "grid gap-x-10 gap-y-4 md:grid-cols-2" : "space-y-4"}`}>
                    {c.syllabus.map((part) => (
                      <li key={part.label}>
                        <span className="text-sm font-semibold text-indigo-600">{part.label}</span>
                        <span className="block font-semibold text-gray-900">{part.title}</span>
                        <span className="block text-gray-600">{part.topics}</span>
                      </li>
                    ))}
                    {c.projects && (
                      <li className={`border-t border-gray-200 pt-4 text-gray-600 ${wide ? "md:col-span-2" : ""}`}>
                        <span className="block font-semibold text-gray-900">Projects</span>
                        {c.projects}
                      </li>
                    )}
                  </ol>
                </details>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-[15px] text-gray-600">Job support is placement assistance, not a placement guarantee. The hiring decision is always the company&apos;s.</p>
      </div>
    </section>
  );
}
