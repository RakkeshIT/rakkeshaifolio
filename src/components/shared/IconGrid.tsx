"use client";

import Image, { type StaticImageData } from "next/image";
import { motion, MotionConfig, type Variants } from "framer-motion";
import { Plus } from "lucide-react";

const colors = {
  pink: "bg-pink-50 ring-pink-100 group-hover:bg-pink-100 group-hover:ring-pink-300",
  indigo:
    "bg-indigo-50 ring-indigo-100 group-hover:bg-indigo-100 group-hover:ring-indigo-300",
  yellow:
    "bg-yellow-50 ring-yellow-200/70 group-hover:bg-yellow-100 group-hover:ring-yellow-400",
};

// The tiles appear one after another, once, when the group scrolls into view
const list: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.045 } },
};

const tile: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.94 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
};

const boxClass =
  "flex h-full min-h-24 flex-col items-center justify-center gap-2.5 rounded-2xl px-1 py-4 text-center sm:min-h-28";
const labelClass = "text-xs font-medium text-gray-800 sm:text-sm";

interface IconGridProps {
  title: string;
  data: { id: number; name: string; label: string }[];
  iconMap: Record<string, StaticImageData>;
  color: keyof typeof colors;
  /** Tailwind grid-cols classes */
  columns: string;
  /** Adds a last tile saying more skills are on the way */
  showLearning?: boolean;
}

export const IconGrid = ({
  title,
  data,
  iconMap,
  color,
  columns,
  showLearning,
}: IconGridProps) => (
  <MotionConfig reducedMotion="user">
    <div>
      <h3 className="mb-5 text-xl font-semibold text-gray-900 sm:text-2xl">
        {title}
      </h3>
      <motion.ul
        variants={list}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
        className={`grid gap-3 sm:gap-4 ${columns}`}
      >
        {data.map(({ id, name, label }) => (
          <motion.li key={id} variants={tile} className="group">
            <div
              className={`${boxClass} ring-1 transition duration-300 ring-inset motion-safe:group-hover:-translate-y-1 ${colors[color]}`}
            >
              {iconMap[name] && (
                <Image
                  src={iconMap[name]}
                  alt=""
                  width={40}
                  height={40}
                  className="size-8 object-contain transition-transform duration-300 motion-safe:group-hover:scale-115 sm:size-10"
                />
              )}
              <span className={labelClass}>{label}</span>
            </div>
          </motion.li>
        ))}
        {showLearning && (
          <motion.li variants={tile}>
            <div
              className={`${boxClass} border-2 border-dashed border-indigo-200`}
            >
              <Plus className="size-7 text-indigo-500 sm:size-8" />
              <span className={labelClass}>Learning more</span>
            </div>
          </motion.li>
        )}
      </motion.ul>
    </div>
  </MotionConfig>
);
