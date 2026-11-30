"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 py-12 antialiased">
        <div
          role="alertdialog"
          className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xl text-zinc-950"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Application Error</h1>
              <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                {error.message || "A critical error occurred. Please reload the page."}
              </p>
            </div>
          </div>

          {error.digest && (
            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-500">
              Digest: {error.digest}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
