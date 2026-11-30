"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import axios from "axios";
import { AlertCircle, RotateCcw } from "lucide-react";
import { extractErrorMessage } from "@/app/lib/errorHandler";

interface Props {
  folder: string;
}

const ProjectCarousel = ({ folder }: Props) => {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchImage = async () => {
      try {
        const res = await axios.get<string[]>(
          `/api/project-images?folder=${encodeURIComponent(folder)}`
        );
        if (!active) return;
        setImages(Array.isArray(res.data) ? res.data : []);
        setError(null);
      } catch (err: unknown) {
        if (!active) return;
        setError(extractErrorMessage(err, "Could not load project preview images."));
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchImage();
    return () => {
      active = false;
    };
  }, [folder, retryCount]);

  if (!loading && error) {
    return (
      <div
        role="alert"
        className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-center text-white"
      >
        <AlertCircle className="h-8 w-8 text-red-400" />
        <p className="text-sm text-red-200 max-w-md">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError(null);
            setRetryCount((c) => c + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20 transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <Carousel className="h-full w-full">
      <CarouselContent>
        {images.map((image, i) => (
          <CarouselItem key={i} className="h-full w-full">
            <Image
              src={image}
              alt=""
              width={1000}
              height={1000}
              className="h-auto w-full object-contain"
              sizes="(max-width: 768px) 100vw, 1000px"
            />
          </CarouselItem>
        ))}

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-50">
            <div className="w-10 h-10 border-4 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mb-4" />
            <span className="text-sm text-white animate-pulse">
              Loading Images...
            </span>
          </div>
        )}
      </CarouselContent>
    </Carousel>
  );
};

export default ProjectCarousel;
