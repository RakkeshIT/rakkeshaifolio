'use client'
import { useRef } from "react";
import About from "./About";
import Contacts from "./Contacts";
import HeroSection from "./HeroSection";
import Projects from "./Projects";
import Skill from "./Skill";
import ChatBot from "@/components/chatbot/ChatBot";
import HeaderNavbar from "@/components/layout/HeaderNavbar";
import { sectionIds } from "@/components/layout/navConfig";

export default function HomePage() {
  const homeRef = useRef<HTMLDivElement>(null!)
  const aboutRef = useRef<HTMLDivElement>(null!)
  const skillRef = useRef<HTMLDivElement>(null!)
  const projectsRef = useRef<HTMLDivElement>(null!)
  const contactRef = useRef<HTMLDivElement>(null!)
  return (
    <div >

      <HeaderNavbar
        section={{
          homeRef,
          aboutRef,
          skillRef,
          projectsRef,
          contactRef,
        }}
      />

      <div ref={homeRef} id={sectionIds.homeRef}>
      <HeroSection section={{contactRef}}/>
      </div>
      <div ref={aboutRef} id={sectionIds.aboutRef}>
      <About/>

      </div>
      <div ref={skillRef} id={sectionIds.skillRef}>
      <Skill/>

      </div>
      <div ref={projectsRef} id={sectionIds.projectsRef}>
      <Projects/>

      </div>
      <div ref={contactRef} id={sectionIds.contactRef}>
      <Contacts/>

      </div>

      <ChatBot
        onContact={() =>
          contactRef.current?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          })
        }
      />
    </div>
  );
}
