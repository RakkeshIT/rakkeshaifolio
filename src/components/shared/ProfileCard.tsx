"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import styles from "./ProfileCard.module.css";

interface ProfileCardProps {
  name: string;
  role: string;
  /** Portrait with a transparent background */
  image: StaticImageData;
}

/** Resting light: centred, coming from the top left */
const REST = { x: 0, y: 0, angle: 320 };

/** Event-pass style badge. Hover (or tap on touch) turns it to its back. */
const ProfileCard = ({ name, role, image }: ProfileCardProps) => {
  const [flipped, setFlipped] = useState(false);
  const [light, setLight] = useState(REST);

  // Move the edge light, foil and glare with the pointer
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setLight({ x, y, angle: (Math.atan2(y, x) * 180) / Math.PI + 90 });
  };

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") setFlipped(true);
  };

  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    setLight(REST);
    if (e.pointerType === "mouse") setFlipped(false);
  };

  // Touch has no hover, so a tap turns the badge and another turns it back
  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") setFlipped((prev) => !prev);
  };

  return (
    <div
      className={`${styles.card} ${flipped ? styles.flipped : ""}`}
      style={
        {
          "--x": light.x,
          "--mx": -light.x,
          "--y": light.y,
          "--ang": `${light.angle}deg`,
        } as CSSProperties
      }
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerUp}
    >
      <div className={styles.inner}>
        <span className={styles.strap} />
        <span className={styles.clip} />

        <div className={styles.face}>
          <span className={styles.foil} />
          <span className={styles.slot} />
          <Image
            src={image}
            alt={name}
            // Already a small WebP. Resizing it again visibly blurs the face.
            unoptimized
            className={styles.photo}
          />
          <div className={styles.foot}>
            <h3 className={styles.name}>{name}</h3>
            <p className={styles.role}>{role}</p>
          </div>
        </div>

        <div className={`${styles.face} ${styles.back}`}>
          <span className={styles.foil} />
          <p className={styles.name}>{name}</p>
          <p className={styles.bio}>
            I work directly with users, turn real problems into working
            products, and ship them end to end, from first idea to production.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
