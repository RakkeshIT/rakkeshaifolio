export const ADMIN_COOKIE_NAME = "admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function getConfiguredAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email || null;
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return null;
  }
  return secret;
}

function constantTimeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;

  for (let i = 0; i < maxLen; i++) {
    const aByte = i < aBytes.length ? aBytes[i] : 0;
    const bByte = i < bBytes.length ? bBytes[i] : 0;
    diff |= aByte ^ bByte;
  }

  return diff === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value)
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function isAdminAuthConfigured(): boolean {
  const hasEmail = Boolean(getConfiguredAdminEmail());
  const hasPassword = Boolean(
    process.env.ADMIN_PASSWORD?.trim() ||
      process.env.ADMIN_PASSWORD_HASH?.trim()
  );
  const hasSecret = Boolean(getSessionSecret());
  return hasEmail && hasPassword && hasSecret;
}

export async function validateAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const configuredEmail = getConfiguredAdminEmail();
  const secret = getSessionSecret();
  if (!configuredEmail || !secret) {
    return false;
  }

  const normalizedInputEmail = email.trim().toLowerCase();
  if (!constantTimeEqual(normalizedInputEmail, configuredEmail)) {
    return false;
  }

  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim().toLowerCase();
  if (configuredHash) {
    const inputHash = await sha256Hex(password);
    return constantTimeEqual(inputHash, configuredHash);
  }

  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) {
    return false;
  }

  return constantTimeEqual(password, configuredPassword);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey | null> {
  const secret = getSessionSecret();
  if (!secret) return null;

  const secretBytes = new TextEncoder().encode(secret);
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createAdminSessionToken(email: string): Promise<string> {
  const key = await importHmacKey();
  if (!key) {
    throw new Error(
      "ADMIN_SESSION_SECRET (min 16 chars) must be configured in environment variables."
    );
  }

  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });

  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64)
  );
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));

  return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined
): Promise<{ email: string } | null> {
  if (!token) return null;

  const configuredEmail = getConfiguredAdminEmail();
  if (!configuredEmail) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const key = await importHmacKey();
    if (!key) return null;

    const sigBytes = fromBase64Url(sigB64);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(payloadB64)
    );

    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(fromBase64Url(payloadB64));
    const parsed = JSON.parse(payloadJson) as {
      email?: string;
      exp?: number;
    };

    if (
      typeof parsed.email !== "string" ||
      !constantTimeEqual(parsed.email, configuredEmail) ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function isSafeInternalPath(path: string | null | undefined): boolean {
  if (!path) return false;
  return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");
}
