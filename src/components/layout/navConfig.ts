import type { RefObject } from "react";
import type { StaticImageData } from "next/image";
import {
  GraduationCap,
  PenTool,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import CoursePreview from "@/assets/Course/MERN.jpg";
import WebinarPreview from "@/assets/webinars/02-aug.png";

export type SectionKey =
  "homeRef" | "aboutRef" | "skillRef" | "projectsRef" | "contactRef";

export type SectionRefs = Record<SectionKey, RefObject<HTMLDivElement>>;

/** Id of each home page section, so other pages can link to it as "/#about" */
export const sectionIds: Record<SectionKey, string> = {
  homeRef: "home",
  aboutRef: "about",
  skillRef: "skills",
  projectsRef: "projects",
  contactRef: "contact",
};

export type MenuLink = {
  label: string;
  desc: string;
  href: string;
  icon: LucideIcon;
  /** Picture shown in the desktop dropdown while this link is hovered */
  preview: StaticImageData | string;
};

export type NavItem =
  | { type: "section"; label: string; refKey: SectionKey }
  | { type: "link"; label: string; href: string }
  | {
      type: "menu";
      label: string;
      links: MenuLink[];
      /** Size of the desktop dropdown, so it can glide between menus */
      width: number;
      height: number;
    };

/* Sections stay in the order they appear on the page */
export const navItems: NavItem[] = [
  { type: "section", label: "Home", refKey: "homeRef" },
  { type: "section", label: "About", refKey: "aboutRef" },
  { type: "section", label: "Skills", refKey: "skillRef" },
  { type: "section", label: "Projects", refKey: "projectsRef" },
  { type: "link", label: "Experience", href: "/experience" },
  {
    type: "menu",
    label: "My Works",
    width: 660,
    height: 228,
    links: [
      {
        label: "My Webinars",
        desc: "Live sessions on careers and interviews",
        href: "/webinar",
        icon: Video,
        preview: WebinarPreview,
      },
      {
        label: "Courses",
        desc: "Full stack, AI SaaS, AI agents and more",
        href: "/course",
        icon: GraduationCap,
        preview: CoursePreview,
      },
      {
        label: "My Student Community",
        desc: "Learn and build with Vairaa Coders",
        href: "/my-community",
        icon: Users,
        preview: "/ProjectDetails/Annamalai/10.png",
      },
    ],
  },
  {
    type: "menu",
    label: "Products",
    width: 580,
    height: 196,
    links: [
      {
        label: "Whiteboard",
        desc: "Interactive drawing & brainstorming canvas",
        href: "https://vairaa-whiteboard.vercel.app/",
        icon: PenTool,
        preview: "/whiteboard.svg",
      },
    ],
  },
  { type: "section", label: "Contact", refKey: "contactRef" },
];
