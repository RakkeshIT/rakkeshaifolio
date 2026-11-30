"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { FieldError } from "@/components/ui/status-dialog";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  isValidHttpUrl,
  parseApiResponse,
  validateImageFile,
} from "@/app/lib/errorHandler";

interface WebinarFormState {
  title: string;
  shortDescription: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  locationType: string;
  location: string;
  venue: string;
  status: string;
  agendaLink: string;
  registrationLink: string;
  speakerName: string;
  speakerRole: string;
  speakerLinkedIn: string;
  speakerPortfolio: string;
}

type WebinarFieldKey = keyof WebinarFormState | "coverImage";
type WebinarErrors = Partial<Record<WebinarFieldKey, string>>;

function validateWebinarForm(
  form: WebinarFormState,
  coverImage: File | null
): WebinarErrors {
  const errors: WebinarErrors = {};

  if (!form.title.trim()) {
    errors.title = "Webinar title is required.";
  } else if (form.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters.";
  }

  const coverErr = validateImageFile(coverImage, {
    required: true,
    maxSizeMB: 5,
    label: "Cover image",
  });
  if (coverErr) errors.coverImage = coverErr;

  if (!form.shortDescription.trim()) {
    errors.shortDescription = "Short description is required.";
  } else if (form.shortDescription.trim().length < 10) {
    errors.shortDescription = "Short description must be at least 10 characters.";
  }

  if (!form.description.trim()) {
    errors.description = "Full description is required.";
  } else if (form.description.trim().length < 20) {
    errors.description = "Full description must be at least 20 characters.";
  }

  if (!form.date) {
    errors.date = "Date is required.";
  }

  if (!form.startTime) {
    errors.startTime = "Start time is required.";
  }

  if (!form.endTime) {
    errors.endTime = "End time is required.";
  } else if (form.startTime && form.endTime <= form.startTime) {
    errors.endTime = "End time must be after start time.";
  }

  if (!form.speakerName.trim()) {
    errors.speakerName = "Speaker name is required.";
  }

  if (!form.speakerRole.trim()) {
    errors.speakerRole = "Speaker role is required.";
  }

  const urlFields: Array<[keyof WebinarFormState, string]> = [
    ["agendaLink", "Agenda link"],
    ["registrationLink", "Registration link"],
    ["speakerLinkedIn", "LinkedIn profile"],
    ["speakerPortfolio", "Portfolio URL"],
  ];

  for (const [key, label] of urlFields) {
    if (!isValidHttpUrl(form[key])) {
      errors[key] = `${label} must be a valid http:// or https:// URL.`;
    }
  }

  return errors;
}

export default function CreateWebinarPage() {
  const router = useRouter();
  const { showError, showSuccess } = useErrorDialog();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<WebinarFormState>({
    title: "",
    shortDescription: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    duration: "",
    locationType: "Online",
    location: "",
    venue: "",
    status: "Upcoming",
    agendaLink: "",
    registrationLink: "",
    speakerName: "",
    speakerRole: "",
    speakerLinkedIn: "",
    speakerPortfolio: "",
  });

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [touched, setTouched] = useState<Partial<Record<WebinarFieldKey, boolean>>>({});
  const [errors, setErrors] = useState<WebinarErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const revalidate = (
    nextForm: WebinarFormState,
    nextCover: File | null,
    fields: WebinarFieldKey[]
  ) => {
    const allErrors = validateWebinarForm(nextForm, nextCover);
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) {
        next[f] = allErrors[f];
      }
      return next;
    });
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const field = e.target.name as keyof WebinarFormState;
    const nextForm = { ...form, [field]: e.target.value };
    setForm(nextForm);
    setFormError(null);

    const fieldsToCheck: WebinarFieldKey[] =
      field === "startTime" || field === "endTime"
        ? ["startTime", "endTime"]
        : [field];

    if (touched[field] || e.target.value.trim().length > 0) {
      revalidate(nextForm, coverImage, fieldsToCheck);
    }
  };

  const handleBlur = (field: WebinarFieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    revalidate(form, coverImage, [field]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCoverImage(file);
    setTouched((prev) => ({ ...prev, coverImage: true }));
    setFormError(null);
    revalidate(form, file, ["coverImage"]);
  };

  const retryRef = useRef<() => void>(() => {});

  const submitWebinar = async () => {
    if (!coverImage) return;
    try {
      setLoading(true);
      setFormError(null);

      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });
      formData.append("coverImage", coverImage);

      const res = await fetch("/api/webinar", {
        method: "POST",
        body: formData,
      });

      await parseApiResponse(res, "Something went wrong while creating webinar.");

      showSuccess({
        title: "Webinar Created",
        message: `"${form.title}" has been saved successfully.`,
        confirmLabel: "Go to Dashboard",
        onConfirm: () => {
          router.push("/dashboard");
        },
      });
    } catch (error: unknown) {
      const message = extractErrorMessage(error, "Failed to create webinar.");
      setFormError(message);
      showError({
        title: "Webinar Creation Failed",
        message,
        details: extractErrorDetails(error),
        onRetry: () => retryRef.current(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    retryRef.current = () => {
      void submitWebinar();
    };
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateWebinarForm(form, coverImage);
    setTouched({
      title: true,
      coverImage: true,
      shortDescription: true,
      description: true,
      date: true,
      startTime: true,
      endTime: true,
      speakerName: true,
      speakerRole: true,
      agendaLink: true,
      registrationLink: true,
      speakerLinkedIn: true,
      speakerPortfolio: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors).find(Boolean);
      setFormError("Please resolve the highlighted validation errors before saving.");
      showError({
        title: "Validation Error",
        message: firstError ?? "Please check the form fields and try again.",
      });
      return;
    }

    await submitWebinar();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto bg-neutral-900 rounded-2xl shadow-xl p-4 sm:p-6 md:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 md:mb-8">
          Create Webinar
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8 md:space-y-10" noValidate>
          {/* BASIC INFO */}
          <section>
            <h2 className="text-xl font-semibold mb-6 border-b border-neutral-700 pb-2">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  onBlur={() => handleBlur("title")}
                  aria-invalid={Boolean(touched.title && errors.title)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.title && errors.title
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.title && (
                  <FieldError message={errors.title} className="text-red-400" />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">Cover Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(touched.coverImage && errors.coverImage)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.coverImage && errors.coverImage
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.coverImage && (
                  <FieldError
                    message={errors.coverImage}
                    className="text-red-400"
                  />
                )}
              </div>

              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">
                  Short Description *
                </label>
                <textarea
                  name="shortDescription"
                  value={form.shortDescription}
                  onChange={handleChange}
                  onBlur={() => handleBlur("shortDescription")}
                  aria-invalid={Boolean(
                    touched.shortDescription && errors.shortDescription
                  )}
                  required
                  rows={3}
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.shortDescription && errors.shortDescription
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.shortDescription && (
                  <FieldError
                    message={errors.shortDescription}
                    className="text-red-400"
                  />
                )}
              </div>

              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">
                  Full Description *
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  onBlur={() => handleBlur("description")}
                  aria-invalid={Boolean(touched.description && errors.description)}
                  required
                  rows={5}
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.description && errors.description
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.description && (
                  <FieldError
                    message={errors.description}
                    className="text-red-400"
                  />
                )}
              </div>
            </div>
          </section>

          {/* DATE & TIME */}
          <section>
            <h2 className="text-xl font-semibold mb-6 border-b border-neutral-700 pb-2">
              Date & Time
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  onBlur={() => handleBlur("date")}
                  aria-invalid={Boolean(touched.date && errors.date)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.date && errors.date
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.date && (
                  <FieldError message={errors.date} className="text-red-400" />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label>Start Time *</label>
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  onBlur={() => handleBlur("startTime")}
                  aria-invalid={Boolean(touched.startTime && errors.startTime)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.startTime && errors.startTime
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.startTime && (
                  <FieldError message={errors.startTime} className="text-red-400" />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label>End Time *</label>
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  onBlur={() => handleBlur("endTime")}
                  aria-invalid={Boolean(touched.endTime && errors.endTime)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.endTime && errors.endTime
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.endTime && (
                  <FieldError message={errors.endTime} className="text-red-400" />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label>Duration</label>
                <input
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3"
                />
              </div>
            </div>
          </section>

          {/* LOCATION */}
          <section>
            <h2 className="text-xl font-semibold mb-6 border-b border-neutral-700 pb-2">
              Location
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-neutral-400">
                  Location Type
                </label>
                <select
                  name="locationType"
                  value={form.locationType}
                  onChange={handleChange}
                  className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-neutral-400">Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-neutral-400">Venue</label>
                <input
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-neutral-400">Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </section>

          {/* EXTERNAL LINKS */}
          <section>
            <h2 className="text-xl font-semibold mb-6 border-b border-neutral-700 pb-2">
              External Links
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">Agenda Link</label>
                <input
                  name="agendaLink"
                  value={form.agendaLink}
                  onChange={handleChange}
                  onBlur={() => handleBlur("agendaLink")}
                  aria-invalid={Boolean(touched.agendaLink && errors.agendaLink)}
                  placeholder="https://..."
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.agendaLink && errors.agendaLink
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.agendaLink && (
                  <FieldError message={errors.agendaLink} className="text-red-400" />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">
                  Registration Link
                </label>
                <input
                  name="registrationLink"
                  value={form.registrationLink}
                  onChange={handleChange}
                  onBlur={() => handleBlur("registrationLink")}
                  aria-invalid={Boolean(
                    touched.registrationLink && errors.registrationLink
                  )}
                  placeholder="https://..."
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 ${
                    touched.registrationLink && errors.registrationLink
                      ? "border-red-500"
                      : "border-neutral-700"
                  }`}
                />
                {touched.registrationLink && (
                  <FieldError
                    message={errors.registrationLink}
                    className="text-red-400"
                  />
                )}
              </div>
            </div>
          </section>

          {/* SPEAKER DETAILS */}
          <section>
            <h2 className="text-xl font-semibold mb-6 border-b border-neutral-700 pb-2">
              Speaker Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">Speaker Name *</label>
                <input
                  name="speakerName"
                  value={form.speakerName}
                  onChange={handleChange}
                  onBlur={() => handleBlur("speakerName")}
                  aria-invalid={Boolean(touched.speakerName && errors.speakerName)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.speakerName && errors.speakerName
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.speakerName && (
                  <FieldError
                    message={errors.speakerName}
                    className="text-red-400"
                  />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">Speaker Role *</label>
                <input
                  name="speakerRole"
                  value={form.speakerRole}
                  onChange={handleChange}
                  onBlur={() => handleBlur("speakerRole")}
                  aria-invalid={Boolean(touched.speakerRole && errors.speakerRole)}
                  required
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.speakerRole && errors.speakerRole
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.speakerRole && (
                  <FieldError
                    message={errors.speakerRole}
                    className="text-red-400"
                  />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">
                  LinkedIn Profile
                </label>
                <input
                  name="speakerLinkedIn"
                  value={form.speakerLinkedIn}
                  onChange={handleChange}
                  onBlur={() => handleBlur("speakerLinkedIn")}
                  aria-invalid={Boolean(
                    touched.speakerLinkedIn && errors.speakerLinkedIn
                  )}
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.speakerLinkedIn && errors.speakerLinkedIn
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.speakerLinkedIn && (
                  <FieldError
                    message={errors.speakerLinkedIn}
                    className="text-red-400"
                  />
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-neutral-400">
                  Portfolio / Website
                </label>
                <input
                  name="speakerPortfolio"
                  value={form.speakerPortfolio}
                  onChange={handleChange}
                  onBlur={() => handleBlur("speakerPortfolio")}
                  aria-invalid={Boolean(
                    touched.speakerPortfolio && errors.speakerPortfolio
                  )}
                  className={`bg-neutral-800 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 ${
                    touched.speakerPortfolio && errors.speakerPortfolio
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-neutral-700 focus:ring-indigo-500"
                  }`}
                />
                {touched.speakerPortfolio && (
                  <FieldError
                    message={errors.speakerPortfolio}
                    className="text-red-400"
                  />
                )}
              </div>
            </div>
          </section>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 px-6 sm:px-8 py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Saving..." : "Save Webinar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
