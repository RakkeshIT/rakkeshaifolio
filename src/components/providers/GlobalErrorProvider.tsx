"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { AlertCircle, WifiOff, X } from "lucide-react";
import {
  StatusDialog,
  type StatusDialogVariant,
} from "@/components/ui/status-dialog";
import {
  extractErrorDetails,
  extractErrorMessage,
} from "@/app/lib/errorHandler";

export interface DialogRequest {
  variant?: StatusDialogVariant;
  title?: string;
  message: string;
  details?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onRetry?: () => void;
}

interface ErrorDialogContextValue {
  showError: (input: string | Omit<DialogRequest, "variant">, unknownError?: unknown) => void;
  showSuccess: (input: Omit<DialogRequest, "variant">) => void;
  showWarning: (input: Omit<DialogRequest, "variant">) => void;
  showConfirm: (input: Omit<DialogRequest, "variant">) => void;
  closeDialog: () => void;
}

const ErrorDialogContext = createContext<ErrorDialogContextValue | null>(null);

export function useErrorDialog(): ErrorDialogContextValue {
  const ctx = useContext(ErrorDialogContext);
  if (!ctx) {
    throw new Error("useErrorDialog must be used inside GlobalErrorProvider");
  }
  return ctx;
}

interface RealtimeBannerError {
  id: number;
  title: string;
  message: string;
  details?: string;
}

const IGNORED_ERROR_PATTERNS = [
  /ResizeObserver loop/i,
  /Script error\.?$/i,
];

function shouldIgnoreRuntimeError(message: string): boolean {
  return IGNORED_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("offline", callback);
  window.addEventListener("online", callback);
  return () => {
    window.removeEventListener("offline", callback);
    window.removeEventListener("online", callback);
  };
}

function getOfflineSnapshot() {
  return typeof navigator !== "undefined" ? !navigator.onLine : false;
}

function getOfflineServerSnapshot() {
  return false;
}

export function GlobalErrorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [dialog, setDialog] = useState<(DialogRequest & { open: boolean }) | null>(
    null
  );
  const [realtimeError, setRealtimeError] = useState<RealtimeBannerError | null>(
    null
  );
  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOfflineSnapshot,
    getOfflineServerSnapshot
  );

  const closeDialog = useCallback(() => {
    setDialog((prev) => (prev ? { ...prev, open: false } : null));
  }, []);

  const showError = useCallback(
    (
      input: string | Omit<DialogRequest, "variant">,
      unknownError?: unknown
    ) => {
      if (typeof input === "string") {
        const message = unknownError
          ? extractErrorMessage(unknownError, input)
          : input;
        const details = unknownError
          ? extractErrorDetails(unknownError)
          : undefined;
        setDialog({
          open: true,
          variant: "error",
          title: "Something went wrong",
          message,
          details,
        });
        return;
      }

      setDialog({
        open: true,
        variant: "error",
        title: input.title ?? "Error",
        message: input.message,
        details: input.details,
        confirmLabel: input.confirmLabel,
        cancelLabel: input.cancelLabel,
        onConfirm: input.onConfirm,
        onRetry: input.onRetry,
      });
    },
    []
  );

  const showSuccess = useCallback((input: Omit<DialogRequest, "variant">) => {
    setDialog({
      open: true,
      variant: "success",
      title: input.title ?? "Success",
      message: input.message,
      details: input.details,
      confirmLabel: input.confirmLabel,
      onConfirm: input.onConfirm,
    });
  }, []);

  const showWarning = useCallback((input: Omit<DialogRequest, "variant">) => {
    setDialog({
      open: true,
      variant: "warning",
      title: input.title ?? "Attention Required",
      message: input.message,
      details: input.details,
      confirmLabel: input.confirmLabel,
      onConfirm: input.onConfirm,
    });
  }, []);

  const showConfirm = useCallback((input: Omit<DialogRequest, "variant">) => {
    setDialog({
      open: true,
      variant: "confirm",
      title: input.title ?? "Confirm Action",
      message: input.message,
      details: input.details,
      confirmLabel: input.confirmLabel ?? "Confirm",
      cancelLabel: input.cancelLabel ?? "Cancel",
      onConfirm: input.onConfirm,
    });
  }, []);

  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      const message = extractErrorMessage(
        event.error ?? event.message,
        "An unexpected application error occurred."
      );
      if (shouldIgnoreRuntimeError(message)) return;

      setRealtimeError({
        id: Date.now(),
        title: "Runtime Error Detected",
        message,
        details: event.filename
          ? `${event.filename}:${event.lineno}:${event.colno}`
          : undefined,
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const message = extractErrorMessage(
        event.reason,
        "An unhandled asynchronous error occurred."
      );
      if (shouldIgnoreRuntimeError(message)) return;

      setRealtimeError({
        id: Date.now(),
        title: "Unhandled Request Error",
        message,
        details: extractErrorDetails(event.reason),
      });
    };

    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  useEffect(() => {
    if (!realtimeError) return;
    const timer = setTimeout(() => {
      setRealtimeError(null);
    }, 8000);
    return () => clearTimeout(timer);
  }, [realtimeError]);

  return (
    <ErrorDialogContext.Provider
      value={{
        showError,
        showSuccess,
        showWarning,
        showConfirm,
        closeDialog,
      }}
    >
      {children}

      {/* Real-time offline indicator */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-[95] flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 shadow-lg"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-amber-600" />
          <span>You are offline. Network requests may fail until reconnected.</span>
        </div>
      )}

      {/* Real-time uncaught error toast with one-click dialog inspection */}
      {realtimeError && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed bottom-4 right-4 z-[95] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-red-200 bg-white p-3.5 text-zinc-950 shadow-xl"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-950">
                {realtimeError.title}
              </p>
              <p className="mt-0.5 text-xs text-zinc-600 line-clamp-2">
                {realtimeError.message}
              </p>
              <button
                type="button"
                onClick={() => {
                  const current = realtimeError;
                  setRealtimeError(null);
                  showError({
                    title: current.title,
                    message: current.message,
                    details: current.details,
                  });
                }}
                className="mt-2 text-xs font-semibold text-red-600 hover:text-red-700 underline cursor-pointer"
              >
                View details
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRealtimeError(null)}
              aria-label="Dismiss error notification"
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Global Status / Error Dialog */}
      {dialog && (
        <StatusDialog
          open={dialog.open}
          onOpenChange={(open) => {
            if (!open) closeDialog();
          }}
          variant={dialog.variant}
          title={dialog.title ?? "Notification"}
          description={dialog.message}
          details={dialog.details}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          onConfirm={dialog.onConfirm}
          onRetry={
            dialog.onRetry
              ? () => {
                  const retryFn = dialog.onRetry;
                  closeDialog();
                  retryFn?.();
                }
              : undefined
          }
        />
      )}
    </ErrorDialogContext.Provider>
  );
}
