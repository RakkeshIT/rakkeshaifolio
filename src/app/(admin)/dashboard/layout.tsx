"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  parseApiResponse,
} from "@/app/lib/errorHandler";
import {
  LayoutDashboard,
  Users,
  Video,
  BookOpen,
  ExternalLink,
  LogOut,
  Menu,
  X,
  PlusSquare,
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Webinar Registrations",
    href: "/dashboard/registrations",
    icon: Users,
    exact: false,
  },
  {
    label: "Create Webinar",
    href: "/create/webinar",
    icon: PlusSquare,
    exact: false,
  },
  {
    label: "Create Course",
    href: "/create/course",
    icon: BookOpen,
    exact: false,
  },
];

const EXTERNAL_LINKS = [
  { label: "Public Webinars", href: "/webinar", icon: Video },
  { label: "Portfolio Home", href: "/", icon: ExternalLink },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showError } = useErrorDialog();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/admin/logout", { method: "POST" });
      await parseApiResponse(res, "Failed to sign out.");
      router.push("/auth/login");
      router.refresh();
    } catch (err: unknown) {
      showError({
        title: "Sign Out Failed",
        message: extractErrorMessage(err, "Could not sign out. Please try again."),
        details: extractErrorDetails(err),
        onRetry: () => {
          void handleLogout();
        },
      });
    } finally {
      setLoggingOut(false);
    }
  };

  const pageTitle =
    pathname === "/dashboard/registrations"
      ? "Webinar Registrations"
      : pathname === "/dashboard"
        ? "Overview & Webinar Registrations"
        : "Admin Console";

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-zinc-950/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-zinc-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-5 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-zinc-950 text-white text-xs font-semibold flex items-center justify-center">
              VC
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-zinc-950">Vairaa Admin</p>
              <p className="text-[11px] text-zinc-500">Workspace</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-zinc-500 hover:text-zinc-900"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="px-2.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Platform
            </p>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition ${
                      active
                        ? "bg-zinc-100 text-zinc-950 font-medium"
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-zinc-950" : "text-zinc-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-2.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Public Views
            </p>
            <nav className="space-y-1">
              {EXTERNAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-zinc-400 shrink-0" />
                      {item.label}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-zinc-200 shrink-0">
          <div className="px-2.5 py-2 rounded-lg bg-zinc-50 border border-zinc-200/80 mb-2">
            <p className="text-xs font-medium text-zinc-900 truncate">
              Rakkesh Kumar
            </p>
            <p className="text-[11px] text-zinc-500 truncate">
              rakkeshit@gmail.com
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-zinc-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{loggingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-zinc-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-zinc-200 text-zinc-600 hover:text-zinc-950"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-zinc-400 hidden sm:inline">Admin</span>
              <span className="text-zinc-300 hidden sm:inline">/</span>
              <span className="font-medium text-zinc-950 truncate">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/webinar"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition"
            >
              Webinars Page
              <ExternalLink className="w-3 h-3" />
            </Link>
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-zinc-100 text-xs font-medium text-zinc-700">
              rakkeshit@gmail.com
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
