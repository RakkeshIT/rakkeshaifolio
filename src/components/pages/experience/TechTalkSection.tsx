"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { techTalks } from "@/data/techTalks";

export default function TechTalkSection() {
  return (
    <section id="techtalks" className="scroll-mt-20 bg-black py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
          Tech Talks & Workshops
        </h2>
        <p className="mt-4 max-w-2xl text-neutral-400">
          Workshops and technical sessions delivered at colleges and
          institutions.
        </p>

        <div className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-2 md:gap-8">
          {techTalks.map((talk, i) => (
            <motion.article
              key={talk.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.6,
                delay: (i % 2) * 0.12,
                ease: [0.22, 0.61, 0.36, 1],
              }}
            >
              <Link
                href={`/experience/${talk.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 transition-colors duration-300 hover:border-orange-500/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={talk.coverImage}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 560px, 100vw"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="text-xl leading-snug font-semibold text-white">
                    {talk.title}
                  </h3>
                  <p className="mt-2 text-neutral-300">{talk.college}</p>

                  <div className="mt-4 mb-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-400">
                    <span className="flex items-center gap-2">
                      <Calendar size={16} />
                      {talk.date}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {talk.location}
                    </span>
                  </div>

                  <span className="mt-auto inline-flex items-center gap-2 font-medium text-orange-400">
                    View full details
                    <ArrowRight
                      size={18}
                      className="transition-transform motion-safe:group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
