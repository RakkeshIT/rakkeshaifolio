"use client";

import { useEffect, type PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import styles from "./ProfileCard3D.module.css";

interface ProfileCard3DProps {
  name: string;
  role: string;
  /** Portrait with a transparent background */
  image: StaticImageData;
}

const SPRING = { stiffness: 90, damping: 16 };
/** Degrees of tilt when the pointer is at the edge of the card */
const MAX_TILT = 16;
/** Starting turn, in the same -1 to 1 units as the pointer */
const ENTRANCE = -5;

/** Layered portrait card. Sways on its own and tilts towards the pointer. */
export default function ProfileCard3D({
  name,
  role,
  image,
}: ProfileCard3DProps) {
  const reduceMotion = useReducedMotion();
  // Pointer position, -1 to 1 from the centre of the card
  const pointerX = useMotionValue(ENTRANCE);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, SPRING);
  const y = useSpring(pointerY, SPRING);

  const rotateY = useTransform(x, (v) => v * MAX_TILT);
  const rotateX = useTransform(y, (v) => v * -MAX_TILT);
  const glareX = useTransform(x, (v) => 50 + v * 50);
  const glareY = useTransform(y, (v) => 30 + v * 50);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, #ffffff4d, transparent 55%)`;

  /* The card swings round to face the visitor once, on load */
  useEffect(() => {
    pointerX.set(0);
    if (reduceMotion) x.jump(0);
  }, [pointerX, reduceMotion, x]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      className={styles.scene}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      <div className={styles.sway}>
        <motion.div className={styles.tilt} style={{ rotateX, rotateY }}>
          <span className={styles.backplate} />
          <div className={styles.face}>
            <motion.span
              className={styles.glare}
              style={{ background: glare }}
            />
          </div>
          <span className={styles.ring} />
          <Image
            src={image}
            alt={name}
            // Already a small WebP. Resizing it again visibly blurs the face.
            unoptimized
            priority
            className={styles.photo}
          />
          <div className={styles.plate}>
            <p className="font-semibold text-white">{name}</p>
            <p className="mt-0.5 text-sm text-neutral-300">{role}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
