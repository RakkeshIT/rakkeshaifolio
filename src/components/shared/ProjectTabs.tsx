"use client";

import { useEffect, useRef } from "react";
import {
  AppWindow,
  Bot,
  Hourglass,
  Layers,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export const projectTabs = [
  "All",
  "Full Stack",
  "AI Projects",
  "Frontend",
  "Upcoming",
] as const;

export type ProjectTab = (typeof projectTabs)[number];

const icons: Record<ProjectTab, LucideIcon> = {
  All: LayoutGrid,
  "Full Stack": Layers,
  "AI Projects": Bot,
  Frontend: AppWindow,
  Upcoming: Hourglass,
};

const EASE = "ease-[cubic-bezier(0.22,0.61,0.36,1)]";

type Props = {
  active: ProjectTab;
  setActive: (value: ProjectTab) => void;
  counts: Record<ProjectTab, number>;
};

export default function ProjectTabs({ active, setActive, counts }: Props) {
  const barRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Partial<Record<ProjectTab, HTMLButtonElement | null>>>(
    {},
  );

  /* The highlight glides to the chosen tab */
  useEffect(() => {
    const place = () => {
      const pill = pillRef.current;
      const tab = tabRefs.current[active];
      if (!pill || !tab) return;

      const isFirst = !pill.style.width;
      if (isFirst) pill.style.transition = "none";
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      if (isFirst) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
    };

    place();
    const observer = new ResizeObserver(place);
    if (barRef.current) observer.observe(barRef.current);
    return () => observer.disconnect();
  }, [active]);

  const choose = (tab: ProjectTab) => {
    setActive(tab);

    // On phones the row scrolls sideways, so bring the chosen tab to the middle
    const el = tabRefs.current[tab];
    const scroller = barRef.current?.parentElement;
    if (el && scroller) {
      scroller.scrollTo({
        left: el.offsetLeft - (scroller.clientWidth - el.offsetWidth) / 2,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="-mx-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <div
        ref={barRef}
        role="group"
        aria-label="Filter projects"
        className="relative isolate mx-auto flex w-max rounded-full border border-gray-200 bg-white p-1.5 shadow-lg shadow-gray-900/5"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className={`absolute inset-y-1.5 left-0 -z-10 rounded-full bg-indigo-600 transition-[transform,width] duration-400 motion-reduce:transition-none ${EASE}`}
        />
        {projectTabs.map((tab) => {
          const Icon = icons[tab];
          const isActive = tab === active;
          return (
            <button
              key={tab}
              ref={(el) => {
                tabRefs.current[tab] = el;
              }}
              type="button"
              aria-pressed={isActive}
              onClick={() => choose(tab)}
              className={`group flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors duration-300 lg:px-5 ${
                isActive ? "text-white" : "text-gray-700 hover:text-indigo-600"
              }`}
            >
              <Icon
                size={18}
                className={`transition-transform duration-400 motion-safe:group-hover:scale-110 ${EASE}`}
              />
              {tab}
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs transition-colors duration-300 ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-gray-100 text-gray-600 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
