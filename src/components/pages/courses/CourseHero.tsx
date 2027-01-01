import { ArrowDown, MessageCircle } from "lucide-react";
import Express from "@/assets/skills/Express.svg";
import MongoDB from "@/assets/skills/MongoDB.svg";
import Next from "@/assets/skills/Next.js.svg";
import Node from "@/assets/skills/Node.js.svg";
import ReactLogo from "@/assets/skills/React.svg";
import TypeScript from "@/assets/skills/TypeScript.svg";
import { CourseContact, LiveCourses, rupees } from "@/data/liveCourses";
import CourseScene from "./CourseScene";

const logos = [ReactLogo, TypeScript, Next, Node, MongoDB, Express].map((logo) => logo.src);
const colors = { light: "#c3ccff", main: "#7a6bff", deep: "#3a1fc4", accent: "#ffb547", ink: "#1e1b4b" };
const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white";

export default function CourseHero() {
  return (
    <section data-scene-area className="relative overflow-hidden bg-[#0d0b2b] bg-[radial-gradient(ellipse_at_74%_42%,#4b36d6_0%,#241a78_32%,#0d0b2b_68%)] pt-28 text-white sm:pt-32">
      <div className="mx-auto grid max-w-6xl items-center gap-x-8 px-4 sm:px-6 lg:grid-cols-[1.02fr_1fr]">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">Live courses by Vairaa Coders</h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-indigo-100 lg:mx-0">
            Learn full stack development, AI SaaS, AI agents, React or AI job search with Rakkesh. Every course has a 1 hour daily class, daily live Q&amp;A and a certificate.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href="#live-courses" className={`inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-indigo-950 transition-colors hover:bg-indigo-100 ${focus}`}>
              See live courses <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href={CourseContact.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-13 items-center gap-2 rounded-full border border-white/35 px-7 font-semibold transition-colors hover:border-white hover:bg-white/10 ${focus}`}>
              <MessageCircle size={18} aria-hidden="true" /> Ask on WhatsApp
            </a>
          </div>
        </div>
        <div className="relative -mx-4 h-[340px] sm:mx-0 sm:h-[430px] lg:h-[520px]">
          <CourseScene kind="hero" colors={colors} logos={logos} />
        </div>
      </div>

      <nav aria-label="Live courses" className="relative border-t border-white/15">
        <ul className="mx-auto grid max-w-6xl px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
          {LiveCourses.map((c) => (
            <li key={c.id} className="group/item border-white/15 not-first:border-t sm:nth-2:border-t-0 sm:even:border-l lg:not-first:border-t-0 lg:not-first:border-l">
              <a href={`#${c.id}`} className={`flex h-full items-center justify-between gap-4 py-4 transition-colors hover:text-[#ffb547] sm:block sm:py-5 sm:group-even/item:pl-6 lg:pr-3 lg:pl-5 lg:group-first/item:pl-0 lg:group-even/item:pl-5 ${focus}`}>
                <span className="font-semibold">{c.title}</span>
                <span className="block shrink-0 text-indigo-200 sm:mt-1">{rupees(c.price)}<span className="max-sm:hidden">, {c.duration}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
