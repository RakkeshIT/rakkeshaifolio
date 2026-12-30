"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Briefcase,
  Download,
  FileText,
  GraduationCap,
  LetterText,
  Mic,
  X,
} from "lucide-react";
import portrait from "@/assets/profile-badge.webp";
import { ROLE } from "@/data/profile";
import ProfileCard3D from "./ProfileCard3D";

type ModalType = "experience" | "relieving";

const stats = [
  { value: "1.5+", label: "Years in IT" },
  { value: "5+", label: "Projects Delivered" },
  { value: "5+", label: "Tech Talks" },
];

const certificates: Record<
  ModalType,
  { title: string; items: { role: string; company: string; file: string }[] }
> = {
  experience: {
    title: "Experience Certificates",
    items: [
      {
        role: "Software Trainer & Developer",
        company: "G-TEC Computer Education",
        file: "https://drive.google.com/file/d/1aQ1JA0wUXRCbOobu5UEuDbQADjdX-OqI/view?usp=drive_link",
      },
    ],
  },
  relieving: {
    title: "Relieving Letters",
    items: [
      {
        role: "Software Trainer & Developer",
        company: "G-TEC Computer Education",
        file: "https://drive.google.com/file/d/1Y6dPdhB_SMggBhWw2wgoZ_FhGmOil4Na/view?usp=sharing",
      },
    ],
  },
};

const EASE = [0.22, 0.61, 0.36, 1] as const;
const container: Variants = {
  shown: { transition: { staggerChildren: 0.09 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const resourceLink =
  "flex cursor-pointer items-center gap-2 transition-colors hover:text-orange-400";

const scrollToSection = (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  document
    .querySelector(e.currentTarget.hash)
    ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
};

export default function ExperienceHero() {
  const [modalType, setModalType] = useState<ModalType | null>(null);

  useEffect(() => {
    if (!modalType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalType(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalType]);

  return (
    <section className="relative flex min-h-svh items-center overflow-hidden bg-black pt-28 pb-16">
      {/* Background glow, behind the card */}
      <div className="absolute top-1/2 -right-40 size-[24rem] -translate-y-1/2 rounded-full bg-orange-600/20 blur-[120px] lg:right-0 lg:size-[36rem]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-16 px-6 lg:grid-cols-[7fr_5fr] lg:gap-12">
        <motion.div variants={container} initial="hidden" animate="shown">
          <motion.h1
            variants={item}
            className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl md:text-6xl"
          >
            Rakkesh Kumar J
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-3 text-xl font-medium text-orange-400"
          >
            {ROLE}
          </motion.p>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-300"
          >
            Building scalable CRM systems and enterprise backend architectures
            with the MERN stack, and continuously mentoring developers through
            real-world tech sessions.
          </motion.p>

          <motion.dl
            variants={item}
            className="mt-10 grid max-w-lg grid-cols-3 gap-4 sm:gap-8"
          >
            {stats.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs text-neutral-400 sm:text-sm">
                  {label}
                </dt>
                <dd className="text-3xl font-bold sm:text-4xl">{value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div variants={item} className="mt-10 flex flex-wrap gap-4">
            <a
              href="#industry"
              onClick={scrollToSection}
              className="flex items-center gap-2 rounded-full bg-orange-700 px-7 py-3 font-medium text-white transition-colors duration-300 hover:bg-orange-600"
            >
              <Briefcase size={18} />
              Industry Experience
            </a>
            <a
              href="#techtalks"
              onClick={scrollToSection}
              className="flex items-center gap-2 rounded-full border border-neutral-700 px-7 py-3 font-medium transition-colors duration-300 hover:border-orange-500 hover:text-orange-400"
            >
              <Mic size={18} />
              Webinars & Talks
            </a>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-9 flex flex-wrap gap-x-6 gap-y-4 text-sm text-neutral-400"
          >
            <a
              href="https://drive.google.com/file/d/1TcofeEal1XOcUgIXI5gU3GNXAzNMzI8X/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className={resourceLink}
            >
              <Download size={16} />
              Resume
            </a>
            <a
              href="https://docs.google.com/document/d/1DNCBzZMfebX7tF5GUOLOHOl8J7bxb7dC/edit?usp=drive_link&ouid=113524210708981357379&rtpof=true&sd=true"
              target="_blank"
              rel="noopener noreferrer"
              className={resourceLink}
            >
              <FileText size={16} />
              Cover Letter
            </a>
            <button
              type="button"
              onClick={() => setModalType("experience")}
              className={resourceLink}
            >
              <Briefcase size={16} />
              Experience Certificate
            </button>
            <button
              type="button"
              onClick={() => setModalType("relieving")}
              className={resourceLink}
            >
              <LetterText size={16} />
              Relieving Letter
            </button>
            <a
              href="https://drive.google.com/file/d/1s-ns5367rc9wAzzJA9KghHJfbkDLiahp/view?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              className={resourceLink}
            >
              <GraduationCap size={16} />
              Internship Certificate
            </a>
          </motion.div>
        </motion.div>

        <div className="flex justify-center">
          <ProfileCard3D
            name="Rakkesh Kumar"
            role={ROLE}
            image={portrait}
          />
        </div>
      </div>

      <AnimatePresence>
        {modalType && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalType(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="certificate-title"
              initial={{ y: 24, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="relative max-h-[85vh] w-[95%] max-w-lg overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                autoFocus
                aria-label="Close"
                onClick={() => setModalType(null)}
                className="absolute top-5 right-5 cursor-pointer text-neutral-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <h2 id="certificate-title" className="mb-6 text-2xl font-bold">
                {certificates[modalType].title}
              </h2>

              <div className="space-y-4">
                {certificates[modalType].items.map((cert) => (
                  <div
                    key={cert.file}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-700 bg-neutral-800 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold break-words">{cert.role}</p>
                      <p className="text-sm break-words text-neutral-400">
                        {cert.company}
                      </p>
                    </div>
                    <a
                      href={cert.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex shrink-0 items-center gap-2 rounded-full bg-orange-700 px-4 py-2 text-sm transition-colors hover:bg-orange-600"
                    >
                      <Download size={16} />
                      Download
                    </a>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
