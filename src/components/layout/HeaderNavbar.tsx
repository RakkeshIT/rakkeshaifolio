"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type Variants,
} from "framer-motion";
import { Menu, X } from "lucide-react";

import Logo from "@/assets/NavLogo.png";
import LinkedIn from "@/assets/linkedin.svg";
import Git from "@/assets/github.svg";
import Button from "@/components/shared/NavButton";
import DesktopNav from "./DesktopNav";
import NavMenuLink from "./NavMenuLink";
import {
  navItems,
  sectionIds,
  type SectionKey,
  type SectionRefs,
} from "./navConfig";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/RakkeshIT", icon: Git },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rakkeshit/",
    icon: LinkedIn,
  },
];

const mobileLink =
  "block w-full cursor-pointer rounded-full px-4 py-2.5 text-left text-base font-medium transition-colors duration-300";

const EASE = [0.22, 0.61, 0.36, 1] as const;

/* The phone menu unfolds, then its links follow one after another */
const menuVariants: Variants = {
  closed: { height: 0, opacity: 0, transition: { duration: 0.25, ease: EASE } },
  open: {
    height: "auto",
    opacity: 1,
    transition: { duration: 0.4, ease: EASE, staggerChildren: 0.03 },
  },
};
const menuItemVariants: Variants = {
  closed: { opacity: 0, y: 10 },
  open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

/** Pass `section` on the home page. Elsewhere the section items link back to it. */
const HeaderNavbar = ({ section }: { section?: SectionRefs }) => {
  const router = useRouter();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const pendingSection = useRef<SectionKey | null>(null);
  const [active, setActive] = useState<SectionKey>("homeRef");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const activeLabel = navItems.find((item) => {
    if (item.type === "section") return section && item.refKey === active;
    return item.type === "link" && pathname.startsWith(item.href);
  })?.label;

  /* Highlight the section that is on screen */
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 10);

      if (!section) return;
      const line = window.innerHeight * 0.4;
      const current = navItems.findLast((item) => {
        if (item.type !== "section") return false;
        const el = section[item.refKey].current;
        return el && el.getBoundingClientRect().top <= line;
      });
      if (current?.type === "section") setActive(current.refKey);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [section]);

  /* Close the mobile menu with Escape or a tap outside */
  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setIsMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isMenuOpen]);

  const scrollToSection = (refKey: SectionKey) => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    section?.[refKey].current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const goTo = (refKey: SectionKey) => {
    if (!isMenuOpen) {
      scrollToSection(refKey);
      return;
    }
    // Closing the menu would cancel the scroll, so it starts once it is closed
    pendingSection.current = refKey;
    setIsMenuOpen(false);
  };

  const onMenuClosed = () => {
    if (pendingSection.current) scrollToSection(pendingSection.current);
    pendingSection.current = null;
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6"
      >
        <nav
          aria-label="Main"
          className={`relative mx-auto max-w-6xl rounded-[2rem] border border-gray-200 backdrop-blur-md transition-shadow duration-300 ${
            isMenuOpen ? "bg-white" : "bg-white/95"
          } ${isScrolled || isMenuOpen ? "shadow-lg shadow-gray-900/10" : ""}`}
        >
          <div className="flex h-16 items-center justify-between gap-3 pr-3 pl-5 sm:pl-6">
            <Link
              href="/"
              aria-label="Rakkesh Kumar, home"
              className="shrink-0"
            >
              <Image src={Logo} width={84} height={36} alt="" priority />
            </Link>

            <DesktopNav
              activeLabel={activeLabel}
              onSelect={section ? goTo : undefined}
            />

            <div className="flex shrink-0 items-center gap-1">
              {socialLinks.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-full transition-colors duration-300 hover:bg-indigo-50"
                >
                  <Image src={icon} width={24} height={24} alt="" />
                </a>
              ))}
              <div className="ml-2 hidden sm:block [&>button]:rounded-full">
                <Button text="My Blog" onClick={() => router.push("/blogs")} />
              </div>

              <button
                type="button"
                onClick={() => setIsMenuOpen((open) => !open)}
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
                className="grid size-10 cursor-pointer place-items-center rounded-full text-gray-900 transition-colors duration-300 hover:bg-indigo-50 lg:hidden"
              >
                <motion.span
                  key={isMenuOpen ? "close" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
                </motion.span>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false} onExitComplete={onMenuClosed}>
            {isMenuOpen && (
              <motion.div
                variants={menuVariants}
                initial="closed"
                animate="open"
                exit="closed"
                className="overflow-hidden lg:hidden"
              >
                <div className="grid max-h-[calc(100dvh-6rem)] gap-x-6 gap-y-3 overflow-y-auto border-t border-gray-200 p-4 sm:grid-cols-2">
                  <ul>
                    {navItems.map((item) => {
                      if (item.type === "menu") return null;
                      const isActive = item.label === activeLabel;
                      const linkClass = `${mobileLink} ${isActive ? "bg-indigo-50 text-indigo-600" : "text-gray-700"}`;
                      return (
                        <motion.li key={item.label} variants={menuItemVariants}>
                          {item.type === "section" && section ? (
                            <button
                              type="button"
                              aria-current={isActive ? "location" : undefined}
                              onClick={() => goTo(item.refKey)}
                              className={linkClass}
                            >
                              {item.label}
                            </button>
                          ) : (
                            <Link
                              href={
                                item.type === "link"
                                  ? item.href
                                  : `/#${sectionIds[item.refKey]}`
                              }
                              aria-current={isActive ? "page" : undefined}
                              onClick={() => setIsMenuOpen(false)}
                              className={linkClass}
                            >
                              {item.label}
                            </Link>
                          )}
                        </motion.li>
                      );
                    })}
                    <motion.li variants={menuItemVariants}>
                      <Link
                        href="/blogs"
                        className={`${mobileLink} text-gray-700`}
                      >
                        My Blog
                      </Link>
                    </motion.li>
                  </ul>

                  <div className="space-y-3 border-t border-gray-200 pt-3 sm:border-t-0 sm:pt-0">
                    {navItems.map(
                      (item) =>
                        item.type === "menu" && (
                          <motion.div
                            key={item.label}
                            variants={menuItemVariants}
                          >
                            <p className="px-2.5 py-1.5 text-sm text-gray-500">
                              {item.label}
                            </p>
                            <ul>
                              {item.links.map((link) => (
                                <li key={link.href}>
                                  <NavMenuLink {...link} />
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        ),
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </MotionConfig>
  );
};

export default HeaderNavbar;
