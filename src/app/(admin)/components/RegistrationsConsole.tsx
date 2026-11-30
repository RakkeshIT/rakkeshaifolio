"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  AlertCircle,
  Mail,
  Send,
  Video,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  parseApiResponse,
} from "@/app/lib/errorHandler";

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

interface ReminderEmailConfig {
  configured: boolean;
  provider: "resend" | "smtp" | "none";
  fromAddress: string;
  defaultGroupLink: string;
  socialLinks: {
    youtube: string;
    portfolio: string;
    linkedin: string;
    instagram: string;
  };
}

export default function RegistrationsConsole() {
  const { showError, showConfirm, closeDialog } = useErrorDialog();
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [webinarOptions, setWebinarOptions] = useState<WebinarOption[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedTitle, setSelectedTitle] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<RegistrationRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Reminder modal state
  const [reminderOpen, setReminderOpen] = useState(false);
  const [emailConfig, setEmailConfig] = useState<ReminderEmailConfig | null>(
    null
  );
  const [reminderWebinar, setReminderWebinar] = useState("");
  const [meetLink, setMeetLink] = useState("");
  const [groupLink, setGroupLink] = useState("");
  const [reminderSubject, setReminderSubject] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sendingReminder, setSendingReminder] = useState(false);
  const [reminderFeedback, setReminderFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const retryFetchRef = useRef<() => void>(() => {});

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

      const data = await parseApiResponse<{
        registrations?: RegistrationRow[];
        webinarOptions?: WebinarOption[];
        totalCount?: number;
      }>(res, "Failed to load registrations.");

      setRegistrations(data.registrations ?? []);
      setWebinarOptions(data.webinarOptions ?? []);
      setTotalCount(data.totalCount ?? 0);
    } catch (err: unknown) {
      const message = extractErrorMessage(
        err,
        "Could not load registrations."
      );
      setError(message);
      showError({
        title: "Failed to Load Registrations",
        message,
        details: extractErrorDetails(err),
        onRetry: () => retryFetchRef.current(),
      });
    } finally {
      setLoading(false);
    }
  }, [selectedTitle, search, showError]);

  useEffect(() => {
    retryFetchRef.current = () => {
      void fetchRegistrations();
    };
  }, [fetchRegistrations]);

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

  const executeDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(
        `/api/admin/registrations?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );
      await parseApiResponse(res, "Delete failed.");
      if (activeRow?.id === id) {
        setActiveRow(null);
      }
      await fetchRegistrations();
    } catch (err: unknown) {
      const message = extractErrorMessage(err, "Failed to delete entry.");
      setError(message);
      showError({
        title: "Delete Failed",
        message,
        details: extractErrorDetails(err),
        onRetry: () => {
          void executeDelete(id);
        },
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = (row: RegistrationRow) => {
    showConfirm({
      title: "Delete Registration?",
      message: `Remove ${row.fullName} (${row.email}) from "${row.webinarTitle}"? This action cannot be undone.`,
      confirmLabel: "Delete",
      onConfirm: () => {
        closeDialog();
        void executeDelete(row.id);
      },
    });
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

  const selectedReminderOption = useMemo(
    () => webinarOptions.find((w) => w.title === reminderWebinar) ?? null,
    [webinarOptions, reminderWebinar]
  );

  const openReminderModal = async () => {
    const defaultWebinar =
      selectedTitle !== "all"
        ? selectedTitle
        : webinarOptions.find((w) => w.count > 0)?.title ||
          webinarOptions[0]?.title ||
          "";

    setReminderWebinar(defaultWebinar);
    setReminderSubject(
      defaultWebinar
        ? `Reminder: ${defaultWebinar} — Google Meet Link Inside`
        : ""
    );
    setPreviewHtml(null);
    setReminderFeedback(null);
    setReminderOpen(true);

    try {
      const res = await fetch("/api/admin/webinar-reminders", {
        cache: "no-store",
      });
      if (res.status === 401) {
        window.location.href = "/auth/login";
        return;
      }
      const data = await parseApiResponse<{ config?: ReminderEmailConfig }>(
        res,
        "Failed to load email settings."
      );
      if (data.config) {
        setEmailConfig(data.config);
        setGroupLink((prev) => prev || data.config!.defaultGroupLink);
      }
    } catch (err: unknown) {
      setReminderFeedback({
        type: "error",
        message: extractErrorMessage(err, "Could not load email configuration."),
      });
    }
  };

  const handleReminderWebinarChange = (nextTitle: string) => {
    setReminderWebinar(nextTitle);
    setReminderSubject(
      nextTitle ? `Reminder: ${nextTitle} — Google Meet Link Inside` : ""
    );
    setPreviewHtml(null);
    setReminderFeedback(null);
  };

  const handlePreviewReminder = async () => {
    setReminderFeedback(null);
    setPreviewLoading(true);
    try {
      const res = await fetch("/api/admin/webinar-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webinarTitle: reminderWebinar,
          meetLink,
          groupLink,
          subject: reminderSubject,
          customMessage,
          preview: true,
        }),
      });
      const data = await parseApiResponse<{
        previewHtml?: string;
        subject?: string;
      }>(res, "Failed to generate email preview.");
      setPreviewHtml(data.previewHtml ?? null);
    } catch (err: unknown) {
      setReminderFeedback({
        type: "error",
        message: extractErrorMessage(err, "Unable to preview email."),
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  const executeSendReminder = async () => {
    setSendingReminder(true);
    setReminderFeedback(null);
    try {
      const res = await fetch("/api/admin/webinar-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webinarTitle: reminderWebinar,
          meetLink,
          groupLink,
          subject: reminderSubject,
          customMessage,
          preview: false,
        }),
      });
      const data = await parseApiResponse<{
        message?: string;
        sentCount?: number;
        failedCount?: number;
      }>(res, "Failed to send reminder emails.");

      setReminderFeedback({
        type: data.failedCount ? "error" : "success",
        message:
          data.message ||
          `Formal reminder sent to ${data.sentCount ?? 0} student(s).`,
      });
    } catch (err: unknown) {
      setReminderFeedback({
        type: "error",
        message: extractErrorMessage(err, "Failed to send reminder emails."),
      });
    } finally {
      setSendingReminder(false);
    }
  };

  const handleSendReminderClick = () => {
    const count = selectedReminderOption?.count ?? 0;
    if (!reminderWebinar) {
      setReminderFeedback({
        type: "error",
        message: "Please select a webinar first.",
      });
      return;
    }
    if (!meetLink.trim()) {
      setReminderFeedback({
        type: "error",
        message: "Please enter the Google Meet link.",
      });
      return;
    }
    if (count === 0) {
      setReminderFeedback({
        type: "error",
        message: "No students are registered for this webinar yet.",
      });
      return;
    }

    showConfirm({
      title: "Send Formal Reminder Email?",
      message: `This will send the formal reminder with the Google Meet link to ${count} registered student(s) for "${reminderWebinar}".`,
      confirmLabel: `Send to ${count} Student${count === 1 ? "" : "s"}`,
      onConfirm: () => {
        closeDialog();
        void executeSendReminder();
      },
    });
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openReminderModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            Send Reminder
          </button>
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
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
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
                          onClick={() => handleDelete(row)}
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

      {/* Formal Reminder Email Modal */}
      {reminderOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 flex items-center justify-center p-4"
          onClick={() => setReminderOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white border-b border-zinc-100 px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Formal Webinar Reminder
                </p>
                <h2 className="text-lg font-semibold text-zinc-950 mt-0.5">
                  Send Google Meet Link &amp; Reminder to Registered Students
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReminderOpen(false)}
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition cursor-pointer"
                aria-label="Close reminder modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {emailConfig && !emailConfig.configured && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 space-y-1">
                  <p className="font-semibold">
                    Temp email credentials not configured yet in <code>.env</code>
                  </p>
                  <p>
                    You can preview the email below right now. To actually send emails, add{" "}
                    <code>SMTP_USER</code> &amp; <code>SMTP_PASS</code> (e.g. Gmail App Password) or{" "}
                    <code>RESEND_API_KEY</code> in <code>.env</code> and restart the server.
                  </p>
                </div>
              )}

              {emailConfig && emailConfig.configured && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Active provider:{" "}
                    <strong className="uppercase">{emailConfig.provider}</strong> (
                    {emailConfig.fromAddress})
                  </span>
                  <span className="text-emerald-700">Ready to send</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label
                    htmlFor="reminderWebinarSelect"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Select Webinar <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="reminderWebinarSelect"
                    value={reminderWebinar}
                    onChange={(e) => handleReminderWebinarChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  >
                    <option value="">Choose a webinar...</option>
                    {webinarOptions.map((opt) => (
                      <option key={opt.title} value={opt.title}>
                        {opt.title} ({opt.count} registered)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="meetLinkInput"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Google Meet Link <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Video className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="meetLinkInput"
                      type="url"
                      value={meetLink}
                      onChange={(e) => {
                        setMeetLink(e.target.value);
                        setPreviewHtml(null);
                      }}
                      placeholder="https://meet.google.com/abc-defg-hij"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="groupLinkInput"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Community / WhatsApp Group Link (included in mail)
                  </label>
                  <input
                    id="groupLinkInput"
                    type="url"
                    value={groupLink}
                    onChange={(e) => {
                      setGroupLink(e.target.value);
                      setPreviewHtml(null);
                    }}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="reminderSubjectInput"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Email Subject
                  </label>
                  <input
                    id="reminderSubjectInput"
                    type="text"
                    value={reminderSubject}
                    onChange={(e) => {
                      setReminderSubject(e.target.value);
                      setPreviewHtml(null);
                    }}
                    placeholder="Reminder: Webinar Title — Google Meet Link Inside"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="customMessageInput"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Formal Note / Instructions (optional)
                  </label>
                  <textarea
                    id="customMessageInput"
                    rows={3}
                    value={customMessage}
                    onChange={(e) => {
                      setCustomMessage(e.target.value);
                      setPreviewHtml(null);
                    }}
                    placeholder="We look forward to seeing you live! Please join the Google Meet session 5 minutes early using the joining link below."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>
              </div>

              {emailConfig && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-4 py-3 text-xs text-zinc-600 space-y-1.5">
                  <p className="font-medium text-zinc-800">
                    Automatically included in every mail:
                  </p>
                  <p>
                    Webinar details (Date, Time, Duration, Speaker), Google Meet button, Group Link, and your Social Links:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(
                      [
                        ["YouTube", emailConfig.socialLinks.youtube],
                        ["Portfolio", emailConfig.socialLinks.portfolio],
                        ["LinkedIn", emailConfig.socialLinks.linkedin],
                        ["Instagram", emailConfig.socialLinks.instagram],
                      ] as const
                    ).map(([label, url]) => (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-950"
                      >
                        {label}
                        <ExternalLink className="w-3 h-3 text-zinc-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {reminderFeedback && (
                <div
                  role="alert"
                  className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
                    reminderFeedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  {reminderFeedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{reminderFeedback.message}</span>
                </div>
              )}

              {previewHtml && (
                <div className="border border-zinc-200 rounded-xl overflow-hidden bg-zinc-100">
                  <div className="bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-700 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200">
                    <span>Email Template Preview</span>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-md border border-zinc-300 bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDevice("desktop")}
                          className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                            previewDevice === "desktop"
                              ? "bg-zinc-950 text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          Desktop
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewDevice("mobile")}
                          className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                            previewDevice === "mobile"
                              ? "bg-zinc-950 text-white"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          Mobile (375px)
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewHtml(null)}
                        className="text-zinc-500 hover:text-zinc-900 cursor-pointer"
                      >
                        Hide Preview
                      </button>
                    </div>
                  </div>
                  <div className="p-2 flex justify-center bg-zinc-100">
                    <iframe
                      title="Webinar Reminder Email Preview"
                      srcDoc={previewHtml}
                      className={`h-[460px] bg-zinc-50 border border-zinc-200 rounded-lg transition-all ${
                        previewDevice === "mobile" ? "w-[375px]" : "w-full"
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-zinc-100 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-zinc-500">
                Recipients:{" "}
                <strong className="text-zinc-900">
                  {selectedReminderOption?.count ?? 0} student(s)
                </strong>
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReminderOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePreviewReminder}
                  disabled={previewLoading || !reminderWebinar || !meetLink.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 disabled:opacity-40 text-xs font-medium text-zinc-800 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {previewLoading ? "Rendering..." : "Preview Email"}
                </button>
                <button
                  type="button"
                  onClick={handleSendReminderClick}
                  disabled={
                    sendingReminder ||
                    !reminderWebinar ||
                    !meetLink.trim() ||
                    (selectedReminderOption?.count ?? 0) === 0
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-medium transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingReminder
                    ? "Sending..."
                    : `Send Formal Reminder (${selectedReminderOption?.count ?? 0})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
