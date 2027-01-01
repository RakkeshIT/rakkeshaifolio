"use client";

import { useEffect, useRef } from "react";
import type { SceneColors, SceneKind } from "./courseScenes";

type Props = { kind: SceneKind; colors: SceneColors; logos?: string[] };

/** A 3D picture that fills its parent. It is only drawn while it is on screen, and it is decoration, so screen readers skip it. */
export default function CourseScene({ kind, colors, logos }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let scene: { setVisible: (visible: boolean) => void; dispose: () => void } | undefined;
    let gone = false;
    let started = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          try {
            const { startScene } = await import("./courseScenes");
            if (gone) return;
            const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            scene = startScene(el, { kind, colors, logos, still });
            el.style.opacity = "1";
          } catch {
            return; // No WebGL on this device: the coloured cover stays without the model
          }
        }
        scene?.setVisible(entry.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    observer.observe(el);
    return () => {
      gone = true;
      observer.disconnect();
      scene?.dispose();
    };
  }, [kind, colors, logos]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-700" style={{ touchAction: "pan-y" }} />;
}
