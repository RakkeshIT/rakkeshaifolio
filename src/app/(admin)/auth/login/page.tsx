"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, Loader2 } from "lucide-react";
import { FieldError } from "@/components/ui/status-dialog";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  isValidEmail,
  parseApiResponse,
} from "@/app/lib/errorHandler";

type LoginField = "email" | "password";
type LoginErrors = Partial<Record<LoginField, string>>;

function validateLogin(email: string, password: string): LoginErrors {
  const errs: LoginErrors = {};
  if (!email.trim()) {
    errs.email = "Email is required.";
  } else if (!isValidEmail(email)) {
    errs.email = "Enter a valid email address.";
  }

  if (!password) {
    errs.password = "Password is required.";
  } else if (password.length < 4) {
    errs.password = "Password must be at least 4 characters.";
  }

  return errs;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { showError } = useErrorDialog();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Partial<Record<LoginField, boolean>>>({});
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});

  const retryRef = useRef<() => void>(() => {});

  const performLogin = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      await parseApiResponse(res, "Invalid email or password.");

      const safeTarget =
        nextPath.startsWith("/") &&
        !nextPath.startsWith("//") &&
        !nextPath.startsWith("/\\")
          ? nextPath
          : "/dashboard";
      router.push(safeTarget);
      router.refresh();
    } catch (err: unknown) {
      const message = extractErrorMessage(
        err,
        "Sign in failed. Please try again."
      );
      setError(message);
      showError({
        title: "Sign In Failed",
        message,
        details: extractErrorDetails(err),
        onRetry: () => retryRef.current(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    retryRef.current = () => {
      void performLogin();
    };
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validateLogin(email, password);
    setTouched({ email: true, password: true });
    setFieldErrors(errs);

    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted fields to sign in.");
      return;
    }

    await performLogin();
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-[400px]">
        <div className="bg-white border border-zinc-200 rounded-xl shadow-xs p-7 sm:p-8">
          {/* Header */}
          <div className="mb-7">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-950 text-white mb-4">
              <Lock className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              Admin Sign In
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Vairaa Coders · Webinar &amp; Portfolio Console
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  setError(null);
                  if (touched.email || val.length > 0) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      email: validateLogin(val, password).email,
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, email: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateLogin(email, password).email,
                  }));
                }}
                aria-invalid={Boolean(touched.email && fieldErrors.email)}
                placeholder="rakkeshit@gmail.com"
                className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-white text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition ${
                  touched.email && fieldErrors.email
                    ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                    : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                }`}
              />
              {touched.email && <FieldError message={fieldErrors.email} />}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    setError(null);
                    if (touched.password || val.length > 0) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: validateLogin(email, val).password,
                      }));
                    }
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, password: true }));
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: validateLogin(email, password).password,
                    }));
                  }}
                  aria-invalid={Boolean(touched.password && fieldErrors.password)}
                  placeholder="Enter admin password"
                  className={`w-full px-3.5 py-2 pr-10 text-sm rounded-lg border bg-white text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition ${
                    touched.password && fieldErrors.password
                      ? "border-red-500 focus:ring-red-200 focus:border-red-500"
                      : "border-zinc-300 focus:ring-zinc-950 focus:border-zinc-950"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-400 hover:text-zinc-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {touched.password && <FieldError message={fieldErrors.password} />}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-zinc-950 hover:bg-zinc-800 disabled:opacity-60 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in to Admin Console"
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <Link href="/" className="hover:text-zinc-900 transition">
              ← Back to portfolio
            </Link>
            <Link href="/webinar" className="hover:text-zinc-900 transition">
              Public Webinars
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-500">
          Loading...
        </div>
      }
    >
      <LoginFormInner />
    </React.Suspense>
  );
}
