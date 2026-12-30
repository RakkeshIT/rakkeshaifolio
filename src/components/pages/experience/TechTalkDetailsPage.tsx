"use client";

import { techTalks } from "@/data/techTalks";
import { useParams } from "next/navigation";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProjectCarousel from "@/components/shared/ProjectCarousel";
import Link from "next/link";
export default function TechTalkDetails() {
  const { id } = useParams();
  const talk = techTalks.find((item) => item.id === id);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (!talk) return <div className="px-6 py-40 text-center text-white">Talk not found</div>;

  return (
    <section className="relative bg-black text-white pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pb-24 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute w-[220px] h-[220px] sm:w-[350px] sm:h-[350px] lg:w-[500px] lg:h-[500px] bg-orange-600/20 blur-[70px] sm:blur-[110px] lg:blur-[140px] rounded-full top-[-60px] right-[-60px] lg:top-[-100px] lg:right-[-100px]" />
      <div className="absolute w-[180px] h-[180px] sm:w-[280px] sm:h-[280px] lg:w-[400px] lg:h-[400px] bg-purple-600/20 blur-[60px] sm:blur-[90px] lg:blur-[120px] rounded-full bottom-[-60px] left-[-60px] lg:bottom-[-100px] lg:left-[-100px]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <Link
          href="/experience#techtalks"
          className="text-orange-400 underline underline-offset-4 transition-colors hover:text-orange-300"
        >
          Back to all talks
        </Link>

        {/* Header */}
        <div className="mb-14 mt-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{talk.title}</h1>
          <p className="text-gray-400">{talk.college}</p>
          <p className="text-gray-500 mt-1">{talk.date}</p>
        </div>

        <div className="mb-20">
          <h2 className="text-2xl sm:text-3xl font-semibold mb-10">Event Highlights</h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Students */}
            <div className="relative border border-neutral-800 rounded-2xl p-6 sm:p-8 text-center overflow-hidden group">
              {/* Glow */}
              <div className="absolute w-40 h-40 bg-orange-600/20 blur-3xl rounded-full -top-10 -right-10 group-hover:bg-orange-600/30 transition" />

              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-orange-500 relative z-10">
                {talk.highlights.studentCount}+
              </h3>
              <p className="text-gray-400 mt-3 relative z-10">
                Students Attended
              </p>
            </div>

            {/* Duration */}
            <div className="relative  border border-neutral-800 rounded-2xl p-6 sm:p-8 text-center overflow-hidden group">
              <div className="absolute w-40 h-40 bg-purple-600/20 blur-3xl rounded-full -top-10 -right-10 group-hover:bg-purple-600/30 transition" />

              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-purple-500 relative z-10">
                {talk.highlights.hours} Hrs
              </h3>
              <p className="text-gray-400 mt-3 relative z-10">
                Workshop Duration
              </p>
            </div>

            {/* Topic */}
            <div className="relative  border border-neutral-800 rounded-2xl p-6 sm:p-8 text-center overflow-hidden group">
              <div className="absolute w-40 h-40 bg-blue-600/20 blur-3xl rounded-full -top-10 -right-10 group-hover:bg-blue-600/30 transition" />

              <h3 className="text-2xl font-semibold text-blue-400 relative z-10">
               {talk?.highlights?.skillsCovered.length}+ Skills
              </h3>
              <p className="text-gray-400 mt-3 relative z-10">
                Core Topic Covered
              </p>
            </div>
          </div>
        </div>

        {/* Description Card */}
        <div className="bg-neutral-900/60 border border-neutral-800 backdrop-blur-xl p-5 sm:p-8 rounded-2xl mb-16">
          <p className="text-gray-300 leading-relaxed">{talk.description}</p>
        </div>

        {/* Image Carousel */}
        <section className="mx-auto max-w-6xl px-6 py-16 ">
         <div className=" w-full">
            <ProjectCarousel folder={talk.images} />
          </div>
        </section>


        {/* Feedback Videos */}
        {talk.feedbackVideos && (
          <>    
            <h2 className="text-2xl sm:text-3xl font-semibold mb-8">Feedback</h2>
            <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
              {talk.feedbackVideos.map((video, index) => (
                <div
                  key={index}
                  className="bg-neutral-900 border-4 border-white overflow-hidden shadow-lg"
                >
                  <iframe src={video} className="w-full h-56 sm:h-72" allowFullScreen />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
