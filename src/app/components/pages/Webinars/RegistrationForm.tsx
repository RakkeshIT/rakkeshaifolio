"use client";

import { useState, FormEvent, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  User,
  Loader2,
  AlertCircle,
  Mail,
} from "lucide-react";
import { FieldError } from "@/components/ui/status-dialog";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  isValidEmail,
  isValidPhone,
  parseApiResponse,
} from "@/app/lib/errorHandler";

export interface WebinarRegistrationMeta {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  location: string;
  speakerName: string;
  speakerRole: string;
  status: string;
  cost: string;
  posterSrc: string | null;
}

const ROLE_OPTIONS = [
  "College Student",
  "Fresher / Job Seeker",
  "Working Professional",
  "Career Switcher",
  "Other",
];

type RegistrationField = "fullName" | "email" | "phone" | "questions";
type FieldErrors = Partial<Record<RegistrationField, string>>;

function validateRegistrationFields(values: {
  fullName: string;
  email: string;
  phone: string;
  questions: string;
}): FieldErrors {
  const errs: FieldErrors = {};

  if (!values.fullName.trim()) {
    errs.fullName = "Full name is required.";
  } else if (values.fullName.trim().length < 2) {
    errs.fullName = "Full name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errs.email = "Email address is required.";
  } else if (!isValidEmail(values.email)) {
    errs.email = "Please enter a valid email address.";
  }

  if (!values.phone.trim()) {
    errs.phone = "Phone or WhatsApp number is required.";
  } else if (!isValidPhone(values.phone)) {
    errs.phone = "Enter a valid phone number (7 to 15 digits).";
  }

  if (values.questions.length > 1000) {
    errs.questions = `Questions cannot exceed 1000 characters (${values.questions.length}/1000).`;
  }

  return errs;
}

export default function RegistrationForm({
  webinar,
}: {
  webinar: WebinarRegistrationMeta;
}) {
  const { showError } = useErrorDialog();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roleOrYear, setRoleOrYear] = useState("College Student");
  const [collegeOrCompany, setCollegeOrCompany] = useState("");
  const [city, setCity] = useState("");
  const [questions, setQuestions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Partial<Record<RegistrationField, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<{
    id: string;
    fullName: string;
    email: string;
    webinarTitle: string;
  } | null>(null);

  const revalidateField = (
    field: RegistrationField,
    overrides: Partial<{
      fullName: string;
      email: string;
      phone: string;
      questions: string;
    }> = {}
  ) => {
    const nextValues = {
      fullName: overrides.fullName ?? fullName,
      email: overrides.email ?? email,
      phone: overrides.phone ?? phone,
      questions: overrides.questions ?? questions,
    };
    const nextErrors = validateRegistrationFields(nextValues);
    setFieldErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleFieldBlur = (field: RegistrationField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    revalidateField(field);
  };

  const retryRef = useRef<() => void>(() => {});

  const submitRegistration = async () => {
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/webinar-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webinarSlug: webinar.slug,
          fullName,
          email,
          phone,
          roleOrYear,
          collegeOrCompany,
          city,
          questions,
        }),
      });

      const data = await parseApiResponse<{
        registration: {
          id: string;
          fullName: string;
          email: string;
          webinarTitle: string;
        };
      }>(res, "Could not complete registration.");

      setSubmitted(data.registration);
    } catch (err: unknown) {
      const message = extractErrorMessage(
        err,
        "Something went wrong. Please retry."
      );
      setError(message);
      showError({
        title: "Registration Failed",
        message,
        details: extractErrorDetails(err),
        onRetry: () => retryRef.current(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    retryRef.current = () => {
      void submitRegistration();
    };
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validateRegistrationFields({
      fullName,
      email,
      phone,
      questions,
    });
    setTouched({ fullName: true, email: true, phone: true, questions: true });
    setFieldErrors(errs);

    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted fields before submitting.");
      return;
    }

    await submitRegistration();
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href={`/webinar/${webinar.id}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Webinar Details
          </Link>

          <Link
            href="/webinar"
            className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition"
          >
            All Webinars
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Selected Webinar Summary */}
          <aside className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
            {webinar.posterSrc && (
              <div className="relative w-full aspect-[4/3] bg-zinc-100 border-b border-zinc-200">
                <Image
                  src={webinar.posterSrc}
                  alt={webinar.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 400px"
                  priority
                />
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {webinar.status}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                  {webinar.cost}
                </span>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1">
                  Selected Webinar
                </p>
                <h1 className="text-lg sm:text-xl font-semibold text-zinc-950 leading-snug">
                  {webinar.title}
                </h1>
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                {webinar.shortDescription}
              </p>

              <div className="pt-3 border-t border-zinc-100 space-y-2.5 text-sm text-zinc-700">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{webinar.date || "TBA"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>
                    {webinar.startTime}
                    {webinar.endTime ? ` – ${webinar.endTime}` : ""}
                    {webinar.duration ? ` (${webinar.duration})` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{webinar.location || "Online"}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>
                    {webinar.speakerName}
                    {webinar.speakerRole ? ` · ${webinar.speakerRole}` : ""}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right column: Registration Form */}
          <section className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 shadow-xs">
            {submitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-zinc-950">
                    You&apos;re registered!
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Thank you,{" "}
                    <span className="font-medium text-zinc-900">
                      {submitted.fullName}
                    </span>
                    . Your seat is reserved for:
                  </p>
                </div>

                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-left space-y-1.5 text-sm">
                  <p className="font-medium text-zinc-950">
                    {submitted.webinarTitle}
                  </p>
                  <p className="text-zinc-600">
                    Confirmation Email:{" "}
                    <span className="text-zinc-900">{submitted.email}</span>
                  </p>
                  <p className="text-zinc-600">
                    Date &amp; Time:{" "}
                    <span className="text-zinc-900">
                      {webinar.date} · {webinar.startTime}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-400 pt-1">
                    Registration ID: {submitted.id}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-left text-xs sm:text-sm text-emerald-900">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    You will receive a confirmation email from our team shortly at{" "}
                    <span className="font-medium">{submitted.email}</span> with
                    the webinar details and community group link. Please check your
                    Spam or Promotions folder if you don&apos;t see it in your inbox.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link
                    href={`/webinar/${webinar.id}`}
                    className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition"
                  >
                    Back to Webinar
                  </Link>
                  <Link
                    href="/webinar"
                    className="px-4 py-2 rounded-lg border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-50 transition"
                  >
                    Browse All Webinars
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6 pb-5 border-b border-zinc-100">
                  <h2 className="text-xl font-semibold text-zinc-950">
                    Webinar Registration
                  </h2>
                  <p className="text-sm text-zinc-500 mt-1">
                    Complete your details below to reserve your seat.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Locked Webinar Title indicator */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                      Webinar Title
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={webinar.title}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-800 font-medium cursor-not-allowed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFullName(val);
                          setError(null);
                          if (touched.fullName || val.length > 0) {
                            revalidateField("fullName", { fullName: val });
                          }
                        }}
                        onBlur={() => handleFieldBlur("fullName")}
                        aria-invalid={Boolean(touched.fullName && fieldErrors.fullName)}
                        placeholder="e.g. Karthik Raja"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition ${
                          touched.fullName && fieldErrors.fullName
                            ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                            : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                        }`}
                      />
                      {touched.fullName && (
                        <FieldError message={fieldErrors.fullName} />
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEmail(val);
                          setError(null);
                          if (touched.email || val.length > 0) {
                            revalidateField("email", { email: val });
                          }
                        }}
                        onBlur={() => handleFieldBlur("email")}
                        aria-invalid={Boolean(touched.email && fieldErrors.email)}
                        placeholder="you@example.com"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition ${
                          touched.email && fieldErrors.email
                            ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                            : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                        }`}
                      />
                      {touched.email && <FieldError message={fieldErrors.email} />}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Phone / WhatsApp <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPhone(val);
                          setError(null);
                          if (touched.phone || val.length > 0) {
                            revalidateField("phone", { phone: val });
                          }
                        }}
                        onBlur={() => handleFieldBlur("phone")}
                        aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                        placeholder="+91 98765 43210"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition ${
                          touched.phone && fieldErrors.phone
                            ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                            : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                        }`}
                      />
                      {touched.phone && <FieldError message={fieldErrors.phone} />}
                    </div>

                    <div>
                      <label
                        htmlFor="roleOrYear"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Current Status
                      </label>
                      <select
                        id="roleOrYear"
                        name="roleOrYear"
                        value={roleOrYear}
                        onChange={(e) => setRoleOrYear(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 transition"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="collegeOrCompany"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        College / Company
                      </label>
                      <input
                        id="collegeOrCompany"
                        name="collegeOrCompany"
                        type="text"
                        value={collegeOrCompany}
                        onChange={(e) => setCollegeOrCompany(e.target.value)}
                        placeholder="College or organization name"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 transition"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="city"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Chennai"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="questions"
                        className="block text-xs font-medium text-zinc-700"
                      >
                        Questions or Topics You&apos;d Like Covered (Optional)
                      </label>
                      <span
                        className={`text-[11px] tabular-nums ${
                          questions.length > 1000 ? "text-red-600 font-medium" : "text-zinc-400"
                        }`}
                      >
                        {questions.length}/1000
                      </span>
                    </div>
                    <textarea
                      id="questions"
                      name="questions"
                      rows={3}
                      value={questions}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestions(val);
                        setError(null);
                        if (touched.questions || val.length > 1000) {
                          revalidateField("questions", { questions: val });
                        }
                      }}
                      onBlur={() => handleFieldBlur("questions")}
                      aria-invalid={Boolean(fieldErrors.questions)}
                      placeholder="Any career or technical questions for the speaker..."
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none focus:ring-2 transition resize-none ${
                        fieldErrors.questions
                          ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                          : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                      }`}
                    />
                    <FieldError message={fieldErrors.questions} />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-medium transition cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting Registration...
                      </>
                    ) : (
                      "Confirm Registration"
                    )}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
