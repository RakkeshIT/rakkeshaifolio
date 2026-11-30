"use client";

import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/app/lib/utils";

export type StatusDialogVariant = "error" | "success" | "warning" | "info" | "confirm";

export interface StatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant?: StatusDialogVariant;
  title: string;
  description: string;
  details?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onRetry?: () => void;
  loading?: boolean;
}

const VARIANT_CONFIG: Record<
  StatusDialogVariant,
  {
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
    actionClass: string;
    defaultConfirm: string;
  }
> = {
  error: {
    icon: AlertCircle,
    badgeClass: "bg-red-50 text-red-600 border-red-200",
    actionClass: "bg-red-600 hover:bg-red-700 text-white",
    defaultConfirm: "Close",
  },
  success: {
    icon: CheckCircle2,
    badgeClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
    actionClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
    defaultConfirm: "Continue",
  },
  warning: {
    icon: AlertTriangle,
    badgeClass: "bg-amber-50 text-amber-600 border-amber-200",
    actionClass: "bg-amber-600 hover:bg-amber-700 text-white",
    defaultConfirm: "Understood",
  },
  info: {
    icon: Info,
    badgeClass: "bg-blue-50 text-blue-600 border-blue-200",
    actionClass: "bg-zinc-950 hover:bg-zinc-800 text-white",
    defaultConfirm: "OK",
  },
  confirm: {
    icon: AlertTriangle,
    badgeClass: "bg-red-50 text-red-600 border-red-200",
    actionClass: "bg-red-600 hover:bg-red-700 text-white",
    defaultConfirm: "Confirm",
  },
};

export function StatusDialog({
  open,
  onOpenChange,
  variant = "error",
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onRetry,
  loading = false,
}: StatusDialogProps) {
  const config = VARIANT_CONFIG[variant];
  const Icon = config.icon;
  const showCancel = variant === "confirm" || Boolean(onRetry);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white text-zinc-950 border-zinc-200 rounded-2xl shadow-2xl sm:max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3 text-left">
            <div
              className={cn(
                "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                config.badgeClass
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <AlertDialogTitle className="text-base font-semibold text-zinc-950">
                {title}
              </AlertDialogTitle>
              <AlertDialogDescription className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {description}
              </AlertDialogDescription>
            </div>
          </div>

          {details && (
            <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left font-mono text-xs text-zinc-600 break-words">
              {details}
            </div>
          )}
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-2">
          {showCancel && (
            <AlertDialogCancel
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              {onRetry ? "Dismiss" : cancelLabel}
            </AlertDialogCancel>
          )}

          {onRetry ? (
            <AlertDialogAction
              disabled={loading}
              onClick={(e) => {
                e.preventDefault();
                onRetry();
              }}
              className={cn(config.actionClass, "cursor-pointer")}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Retrying...
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </>
              )}
            </AlertDialogAction>
          ) : (
            <AlertDialogAction
              disabled={loading}
              onClick={(e) => {
                if (onConfirm) {
                  e.preventDefault();
                  onConfirm();
                } else {
                  onOpenChange(false);
                }
              }}
              className={cn(config.actionClass, "cursor-pointer")}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {confirmLabel ?? config.defaultConfirm}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function FieldError({
  message,
  id,
  className,
}: {
  message?: string | null;
  id?: string;
  className?: string;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      className={cn(
        "mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500 animate-in fade-in-0 slide-in-from-top-1 duration-150",
        className
      )}
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
