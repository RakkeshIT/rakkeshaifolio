"use client";

import { MotionConfig } from "framer-motion";
import ExperienceHero from "./ExperienceHero";
import IndustryExperience from "./IndustryExperience";
import TechTalkSection from "./TechTalkSection";

export default function ExperiencePage() {
  return (
    <MotionConfig reducedMotion="user">
      <ExperienceHero />
      <IndustryExperience />
      <TechTalkSection />
    </MotionConfig>
  );
}
