"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  Briefcase,
  GraduationCap,
  LetterText,
  type LucideIcon,
} from "lucide-react";

type Job = {
  role: string;
  company: string;
  period: string;
  isCurrent?: boolean;
  points: string[];
  documents?: { label: string; href: string; icon: LucideIcon }[];
};

const jobs: Job[] = [
  {
    role: "MERN Stack Developer",
    company: "FireSky Technologies Pvt. Ltd.",
    period: "July 2025 – Present",
    isCurrent: true,
    points: [
      "Contributing to development of a scalable CRM platform using the MERN stack.",
      "Designed and implemented secure RESTful APIs with authentication and role-based access control.",
      "Optimized MongoDB queries and improved backend performance.",
      "Debugged production issues and enhanced system stability.",
      "Collaborated with frontend teams for seamless API integration.",
    ],
  },
  {
    role: "Software Trainer & Full Stack Developer",
    company: "G-TEC Computer Education",
    period: "May 2024 – May 2025",
    points: [
      "Delivered training sessions on Full Stack Development to 100+ students.",
      "Designed project-based curriculum covering authentication, APIs, and database systems.",
      "Mentored students in building production-ready applications.",
    ],
    documents: [
      {
        label: "Experience Certificate",
        href: "https://drive.google.com/file/d/1aQ1JA0wUXRCbOobu5UEuDbQADjdX-OqI/view?usp=drive_link",
        icon: Briefcase,
      },
      {
        label: "Relieving Letter",
        href: "https://drive.google.com/file/d/1Y6dPdhB_SMggBhWw2wgoZ_FhGmOil4Na/view?usp=sharing",
        icon: LetterText,
      },
    ],
  },
  {
    role: "Full Stack Developer Intern",
    company: "A1IDEAZ",
    period: "Apr 2024 – Jun 2024",
    points: [
      "Developed and maintained full-stack web applications using Laravel for backend and React.js for frontend.",
      "Implemented authentication systems, RESTful APIs, and database integration.",
    ],
    documents: [
      {
        label: "Internship Certificate",
        href: "https://drive.google.com/file/d/1s-ns5367rc9wAzzJA9KghHJfbkDLiahp/view?usp=drive_link",
        icon: GraduationCap,
      },
    ],
  },
];

export default function IndustryExperience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 65%", "end 65%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section
      id="industry"
      className="scroll-mt-20 bg-neutral-950 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
          Industry Experience
        </h2>
        <p className="mt-4 max-w-2xl text-neutral-400">
          Professional experience building scalable full-stack applications and
          delivering real-world technical solutions.
        </p>

        <ol
          ref={listRef}
          className="relative mt-12 space-y-14 sm:mt-16 sm:space-y-20"
        >
          {/* The rail fills with orange as the visitor scrolls down it */}
          <li
            aria-hidden="true"
            className="absolute inset-y-2 left-[7px] w-0.5 bg-neutral-800 md:left-[17.5rem]"
          >
            <motion.span
              style={{ scaleY: progress }}
              className="block h-full origin-top bg-orange-500"
            />
          </li>

          {jobs.map((job) => (
            <TimelineItem key={job.company} job={job} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function TimelineItem({ job }: { job: Job }) {
  return (
    <motion.li
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -35% 0px" }}
      className="relative grid gap-5 pl-10 md:grid-cols-[15rem_1fr] md:gap-20 md:pl-0"
    >
      <motion.span
        aria-hidden="true"
        variants={{
          hidden: { backgroundColor: "#262626", scale: 0.7 },
          shown: { backgroundColor: "#f97316", scale: 1 },
        }}
        transition={{ duration: 0.4 }}
        className="absolute top-1.5 left-0 size-4 rounded-full ring-4 ring-neutral-950 md:left-[calc(17.5rem-7px)]"
      />

      <div className="md:text-right">
        <p className="font-medium text-neutral-200">{job.period}</p>
        {job.isCurrent && (
          <p className="mt-1 text-sm text-orange-400">Current role</p>
        )}
      </div>

      <motion.div
        variants={{
          hidden: { opacity: 0.25, x: 24 },
          shown: { opacity: 1, x: 0 },
        }}
        transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <h3 className="text-2xl font-semibold text-white">{job.role}</h3>
        <p className="mt-1 text-lg text-orange-400">{job.company}</p>

        <ul className="mt-5 max-w-2xl list-disc space-y-2.5 pl-5 leading-relaxed text-neutral-300 marker:text-neutral-600">
          {job.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        {job.documents && (
          <div className="mt-6 flex flex-wrap gap-3">
            {job.documents.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-4 py-2 text-sm text-neutral-200 transition-colors hover:border-orange-500 hover:text-orange-400"
              >
                <Icon size={16} />
                {label}
              </a>
            ))}
          </div>
        )}
      </motion.div>
    </motion.li>
  );
}
