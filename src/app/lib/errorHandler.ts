export class AppApiError extends Error {
  status?: number;
  details?: string;

  constructor(message: string, status?: number, details?: string) {
    super(message);
    this.name = "AppApiError";
    this.status = status;
    this.details = details;
  }
}

interface AxiosLikeError {
  isAxiosError?: boolean;
  code?: string;
  message?: string;
  config?: { url?: string };
  response?: {
    status?: number;
    data?: { message?: unknown; error?: unknown } | string;
  };
}

function isAxiosLikeError(error: unknown): error is AxiosLikeError {
  if (!error || typeof error !== "object") return false;
  const candidate = error as AxiosLikeError;
  return Boolean(
    candidate.isAxiosError ||
      "response" in candidate ||
      ("code" in candidate && "config" in candidate)
  );
}

export function extractErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (!error) return fallback;

  if (error instanceof AppApiError) {
    return error.message || fallback;
  }

  if (isAxiosLikeError(error)) {
    if (error.code === "ECONNABORTED") {
      return "Request timed out. Please check your connection and try again.";
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
      return "Network error. Unable to reach the server. Please check your internet connection.";
    }
    const data = error.response.data;

    if (typeof data === "string" && data.trim()) {
      return data.trim();
    }
    if (data && typeof data === "object") {
      if (typeof data.message === "string" && data.message.trim()) {
        return data.message.trim();
      }
      if (typeof data.error === "string" && data.error.trim()) {
        return data.error.trim();
      }
    }
    if (error.response.status === 404) {
      return "The requested endpoint or resource was not found (404).";
    }
    if (error.response.status === 401) {
      return "Unauthorized. Please sign in and try again.";
    }
    if (typeof error.response.status === "number" && error.response.status >= 500) {
      return `Server error (${error.response.status}). Please try again shortly.`;
    }
    return error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  if (
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return (error as { message: string }).message || fallback;
  }

  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  return fallback;
}

export function extractErrorDetails(error: unknown): string | undefined {
  if (error instanceof AppApiError) {
    return error.details || (error.status ? `HTTP ${error.status}` : undefined);
  }
  if (isAxiosLikeError(error)) {
    const parts: string[] = [];
    if (error.response?.status) parts.push(`HTTP ${error.response.status}`);
    if (error.config?.url) parts.push(error.config.url);
    if (error.code) parts.push(error.code);
    return parts.length > 0 ? parts.join(" · ") : undefined;
  }
  return undefined;
}

export async function parseApiResponse<T = Record<string, unknown>>(
  res: Response,
  fallbackMessage = "Request failed. Please try again."
): Promise<T> {
  const rawText = await res.text();
  let parsed: unknown = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const serverMessage =
      parsed &&
      typeof parsed === "object" &&
      "message" in parsed &&
      typeof (parsed as { message?: unknown }).message === "string"
        ? (parsed as { message: string }).message
        : parsed &&
            typeof parsed === "object" &&
            "error" in parsed &&
            typeof (parsed as { error?: unknown }).error === "string"
          ? (parsed as { error: string }).error
          : null;

    throw new AppApiError(
      serverMessage || `${fallbackMessage} (HTTP ${res.status})`,
      res.status,
      serverMessage ? `HTTP ${res.status}` : rawText.slice(0, 200) || undefined
    );
  }

  return (parsed ?? {}) as T;
}

/* ==========================================
   REAL-TIME FORM VALIDATION HELPERS
========================================== */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateImageFile(
  file: File | null,
  options: { required?: boolean; maxSizeMB?: number; label?: string } = {}
): string | null {
  const { required = false, maxSizeMB = 5, label = "Image" } = options;

  if (!file) {
    return required ? `${label} is required.` : null;
  }

  if (!file.type.startsWith("image/")) {
    return `${label} must be a valid image file (PNG, JPG, WebP, etc.).`;
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `${label} must be smaller than ${maxSizeMB}MB.`;
  }

  return null;
}
