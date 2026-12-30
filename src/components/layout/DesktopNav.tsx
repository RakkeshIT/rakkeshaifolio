"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import NavMenuLink from "./NavMenuLink";
import {
  navItems,
  sectionIds,
  type NavItem,
  type SectionKey,
} from "./navConfig";

type MenuItem = Extract<NavItem, { type: "menu" }>;

/* One soft ease-out for every movement in the bar */
const EASE = "ease-[cubic-bezier(0.22,0.61,0.36,1)]";
/* Space between the links and the dropdown, so it hangs just below the bar */
const PANEL_GAP = 24;

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface DesktopNavProps {
  activeLabel?: string;
  /** Left out on pages without the home sections, where they become links */
  onSelect?: (refKey: SectionKey) => void;
}

export default function DesktopNav({
  activeLabel,
  onSelect,
}: DesktopNavProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [hovered, setHovered] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  // Where the dropdown was last shown. "glide" is set when it moves straight
  // from one menu to the other instead of opening fresh.
  const [panel, setPanel] = useState({
    x: 0,
    width: 0,
    height: 0,
    glide: false,
  });

  const target = hovered ?? openMenu ?? activeLabel;

  /* The highlight rests on the current section and glides to the hovered link */
  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const pill = pillRef.current;
      const el = target ? itemRefs.current[target] : null;
      if (!pill || !el || !el.offsetWidth) return;

      const isFirst = !pill.style.width;
      if (isFirst) pill.style.transition = "none";
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.transform = `translateX(${el.offsetLeft}px)`;
      pill.style.opacity = "1";
      if (isFirst) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
    };

    place();
    const observer = new ResizeObserver(place);
    if (listRef.current) observer.observe(listRef.current);
    return () => observer.disconnect();
  }, [target]);

  /* Close an open dropdown with Escape or a tap outside */
  useEffect(() => {
    if (!openMenu) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = itemRefs.current[openMenu];
      // Keep keyboard users where they were, not at the top of the page
      if (listRef.current?.contains(document.activeElement)) trigger?.focus();
      setOpenMenu(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const open = ({ label, width, height }: MenuItem) => {
    const trigger = itemRefs.current[label];
    if (!trigger || openMenu === label) return;
    const center = trigger.offsetLeft + trigger.offsetWidth / 2;
    setPanel({
      x: center - width / 2,
      width,
      height,
      glide: openMenu !== null,
    });
    setOpenMenu(label);
  };

  const onEnter = (item: NavItem) => {
    clearTimeout(closeTimer.current);
    setHovered(item.label);
    if (item.type === "menu") open(item);
    else setOpenMenu(null);
  };

  const onLeave = () => {
    // A short wait, so slipping off the edge does not close the dropdown
    closeTimer.current = setTimeout(() => {
      setHovered(null);
      setOpenMenu(null);
    }, 140);
  };

  const renderItem = (item: NavItem) => {
    const { label } = item;
    const isActive = label === activeLabel;
    const shared = {
      ref: (el: HTMLElement | null) => {
        itemRefs.current[label] = el;
      },
      className: `relative flex h-10 cursor-pointer items-center gap-1 rounded-full px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-300 xl:px-4 ${
        isActive || target === label ? "text-indigo-600" : "text-gray-700"
      }`,
    };

    if (item.type === "link" || (item.type === "section" && !onSelect)) {
      return (
        <Link
          href={
            item.type === "link" ? item.href : `/#${sectionIds[item.refKey]}`
          }
          aria-current={isActive ? "page" : undefined}
          {...shared}
        >
          {label}
        </Link>
      );
    }

    if (item.type === "section") {
      return (
        <button
          type="button"
          aria-current={isActive ? "location" : undefined}
          onClick={() => onSelect?.(item.refKey)}
          {...shared}
        >
          {label}
        </button>
      );
    }

    const isOpen = openMenu === label;
    return (
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={(e) => {
          // A mouse has already opened it by hovering
          const { pointerType } = e.nativeEvent as PointerEvent;
          if (isOpen && pointerType !== "mouse") setOpenMenu(null);
          else open(item);
        }}
        {...shared}
      >
        {label}
        <ChevronDown
          size={16}
          className={`transition-transform duration-400 ${EASE} ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
    );
  };

  return (
    <ul
      ref={listRef}
      onPointerEnter={() => clearTimeout(closeTimer.current)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setHovered(null);
          setOpenMenu(null);
        }
      }}
      className="relative isolate hidden items-center lg:flex"
    >
      <li
        ref={pillRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 -z-10 rounded-full bg-indigo-50 opacity-0 transition-[transform,width,opacity] duration-400 motion-reduce:transition-none ${EASE}`}
      />
      <li
        aria-hidden="true"
        style={{
          left: panel.x,
          width: panel.width,
          height: panel.height,
          top: `calc(100% + ${PANEL_GAP}px)`,
        }}
        className={`pointer-events-none absolute -z-20 origin-top rounded-3xl border border-gray-200 bg-white shadow-2xl shadow-gray-900/15 motion-reduce:transition-none ${EASE} ${
          panel.glide
            ? "transition-[left,width,height,opacity,transform] duration-400"
            : "transition-[opacity,transform] duration-300"
        } ${openMenu ? "opacity-100" : "-translate-y-2 scale-[0.97] opacity-0"}`}
      />

      {navItems.map((item) => (
        <li
          key={item.label}
          onPointerEnter={(e) => e.pointerType === "mouse" && onEnter(item)}
        >
          {renderItem(item)}
          {item.type === "menu" && (
            <MenuPanel
              item={item}
              isOpen={openMenu === item.label}
              x={panel.x}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

/** The links and picture of one menu, laid over the shared dropdown shape. */
function MenuPanel({
  item: { links, width, height },
  isOpen,
  x,
}: {
  item: MenuItem;
  isOpen: boolean;
  x: number;
}) {
  const [preview, setPreview] = useState(0);

  return (
    <div
      inert={!isOpen}
      style={{ left: isOpen ? x : undefined, width, paddingTop: PANEL_GAP }}
      className={`absolute top-full transition-[opacity,visibility] motion-reduce:transition-none ${
        isOpen
          ? "visible opacity-100 delay-75 duration-300"
          : "invisible opacity-0 duration-100"
      }`}
    >
      <div
        style={{ height }}
        className="grid grid-cols-[19rem_1fr] items-center gap-3 p-3"
      >
        <div className="relative h-full overflow-hidden rounded-2xl bg-gray-100">
          {links.map(({ href, preview: src }, i) => (
            <Image
              key={href}
              src={src}
              alt=""
              fill
              sizes="304px"
              className={`object-cover transition duration-500 motion-reduce:transition-none ${EASE} ${
                i === preview ? "scale-100 opacity-100" : "scale-110 opacity-0"
              }`}
            />
          ))}
        </div>
        <ul>
          {links.map((link, i) => (
            <li key={link.href}>
              <NavMenuLink {...link} onHighlight={() => setPreview(i)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
