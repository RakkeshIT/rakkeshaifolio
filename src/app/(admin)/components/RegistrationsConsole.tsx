"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  RefreshCw,
  Trash2,
  Eye,
  X,
  Users,
  Calendar,
  Filter,
} from "lucide-react";

interface RegistrationRow {
  id: string;
  webinarId: string;
  webinarTitle: string;
  webinarSlug: string;
  fullName: string;
  email: string;
  phone: string;
  collegeOrCompany: string | null;
  roleOrYear: string | null;
  city: string | null;
  questions: string | null;
  createdAt: string;
}

interface WebinarOption {
  title: string;
  count: number;
}

export default function RegistrationsConsole() {
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [webinarOptions, setWebinarOptions] = useState<WebinarOption[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedTitle, setSelectedTitle] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<RegistrationRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (selectedTitle !== "all") {
        params.set("webinarTitle", selectedTitle);
      }
      if (search.trim()) {
        params.set("search", search.trim());
      }

      const res = await fetch(
        `/api/admin/registrations?${params.toString()}`,
        { cache: "no-store" }
      );

      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load registrations.");
      }

      setRegistrations(data.registrations ?? []);
      setWebinarOptions(data.webinarOptions ?? []);
      setTotalCount(data.totalCount ?? 0);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not load registrations."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedTitle, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRegistrations();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  const activeWebinarsCount = useMemo(
    () => webinarOptions.filter((w) => w.count > 0).length,
    [webinarOptions]
  );

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/registrations?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Delete failed.");
      }
      if (activeRow?.id === id) {
        setActiveRow(null);
      }
      await fetchRegistrations();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete entry.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Webinar Title",
      "Full Name",
      "Email",
      "Phone",
      "Status",
      "College / Company",
      "City",
      "Questions",
      "Registered At",
    ];

    const escapeCsv = (value: string | null | undefined) => {
      const str = String(value ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };

    const lines = [
      headers.join(","),
      ...registrations.map((row) =>
        [
          row.webinarTitle,
          row.fullName,
          row.email,
          row.phone,
          row.roleOrYear,
          row.collegeOrCompany,
          row.city,
          row.questions,
          new Date(row.createdAt).toISOString(),
        ]
          .map(escapeCsv)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      selectedTitle === "all"
        ? "webinar-registrations.csv"
        : `registrations-${selectedTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
            Webinar Registrations
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            View student signups and filter attendees by webinar title.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchRegistrations}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={registrations.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-40 text-white text-xs font-medium transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-medium">
            <span>Total Registrations</span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-950 tabular-nums">
            {totalCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Across all webinars</p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-medium">
            <span>Filtered Attendees</span>
            <Filter className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-950 tabular-nums">
            {registrations.length}
          </p>
          <p className="text-xs text-zinc-500 mt-1 truncate">
            {selectedTitle === "all" ? "All webinar titles" : selectedTitle}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-medium">
            <span>Webinars with Signups</span>
            <Calendar className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-950 tabular-nums">
            {activeWebinarsCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Out of {webinarOptions.length} listed webinars
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <label
              htmlFor="webinarFilter"
              className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1"
            >
              Filter by Webinar Title
            </label>
            <select
              id="webinarFilter"
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950"
            >
              <option value="all">All Webinars ({totalCount})</option>
              {webinarOptions.map((opt) => (
                <option key={opt.title} value={opt.title}>
                  {opt.title} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-6">
            <label
              htmlFor="searchInput"
              className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1"
            >
              Search Students
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="searchInput"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone, college, or city..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Registrations Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Webinar Title</th>
                <th className="py-3 px-4">Organization / City</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    Loading registrations...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <p className="text-sm font-medium text-zinc-900">
                      No registrations found
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {selectedTitle !== "all" || search
                        ? "Try clearing your webinar filter or search query."
                        : "Student signups from webinar registration forms will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                registrations.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-zinc-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-zinc-950">
                        {row.fullName}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {row.roleOrYear || "Participant"}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <p className="text-zinc-900">{row.email}</p>
                      <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                        {row.phone}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top max-w-[280px]">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-800 text-xs font-medium leading-snug">
                        {row.webinarTitle}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <p className="text-zinc-800">
                        {row.collegeOrCompany || "—"}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {row.city || "—"}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs text-zinc-600 tabular-nums">
                      {new Date(row.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                      <br />
                      <span className="text-zinc-400">
                        {new Date(row.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveRow(row)}
                          className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition cursor-pointer"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          disabled={deletingId === row.id}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-50"
                          title="Delete registration"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {activeRow && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/40 flex items-center justify-center p-4"
          onClick={() => setActiveRow(null)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-xl max-w-lg w-full p-6 shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Registration Detail
                </p>
                <h2 className="text-lg font-semibold text-zinc-950 mt-0.5">
                  {activeRow.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveRow(null)}
                className="p-1 rounded-md text-zinc-400 hover:text-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Webinar Title</dt>
                <dd className="font-medium text-zinc-950 mt-0.5">
                  {activeRow.webinarTitle}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Email</dt>
                <dd className="text-zinc-900 mt-0.5">{activeRow.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Phone</dt>
                <dd className="text-zinc-900 mt-0.5">{activeRow.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Current Status</dt>
                <dd className="text-zinc-900 mt-0.5">
                  {activeRow.roleOrYear || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">City</dt>
                <dd className="text-zinc-900 mt-0.5">
                  {activeRow.city || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">College / Company</dt>
                <dd className="text-zinc-900 mt-0.5">
                  {activeRow.collegeOrCompany || "—"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Questions / Notes</dt>
                <dd className="text-zinc-800 mt-1 rounded-lg bg-zinc-50 border border-zinc-200 p-3 text-xs leading-relaxed whitespace-pre-wrap">
                  {activeRow.questions || "No questions submitted."}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveRow(null)}
                className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
