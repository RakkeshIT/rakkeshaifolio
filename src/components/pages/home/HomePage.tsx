'use client'
import { useRef } from "react";
import About from "./About";
import Contacts from "./Contacts";
import HeroSection from "./HeroSection";
import Projects from "./Projects";
import Skill from "./Skill";
import HeaderNavbar from "@/components/layout/HeaderNavbar";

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

      <div ref={homeRef}>
      <HeroSection section={{contactRef}}/>
      </div>
      <div ref={aboutRef}>
      <About/>

      </div>
      <div ref={skillRef}>
      <Skill/>

      </div>
      <div ref={projectsRef}>
      <Projects/>

      </div>
      <div ref={contactRef}>
      <Contacts/>

      </div>
    </div>
  );
}
