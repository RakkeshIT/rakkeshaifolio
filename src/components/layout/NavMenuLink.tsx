import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { MenuLink } from "./navConfig";

interface NavMenuLinkProps extends MenuLink {
  onHighlight?: () => void;
}

export default function NavMenuLink({
  label,
  desc,
  href,
  icon: Icon,
  onHighlight,
}: NavMenuLinkProps) {
  const isExternal = href.startsWith("http");

  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onPointerEnter={onHighlight}
      onFocus={onHighlight}
      className="group/item flex items-center gap-3 rounded-2xl p-2.5 transition-colors duration-300 hover:bg-indigo-50"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors duration-300 group-hover/item:bg-indigo-600 group-hover/item:text-white">
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-gray-900">
          {label}
        </span>
        <span className="block text-[13px] leading-snug text-gray-500">
          {desc}
        </span>
      </span>
      {isExternal && (
        <ArrowUpRight
          size={18}
          className="shrink-0 text-gray-400 transition duration-300 group-hover/item:text-indigo-600 motion-safe:group-hover/item:translate-x-0.5 motion-safe:group-hover/item:-translate-y-0.5"
        />
      )}
    </Link>
  );
}
