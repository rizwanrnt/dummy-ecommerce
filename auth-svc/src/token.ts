/** Auth token issue/validate — isolated low-blast service (PR #500). */

import crypto from "node:crypto";

/** Demo key rotation (PR #500 style) — isolated auth-svc change. */
const DEFAULT_KEY = "aegis-demo-signing-key-v2";
const KEY_VERSION = "v2";

function signingKey(): Buffer {
  return Buffer.from(process.env.AUTH_SIGNING_KEY ?? DEFAULT_KEY);
}

/** Default TTL shortened slightly under rotated key policy. */
export function issueToken(subject: string, ttlSeconds = 1800) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const raw = `${subject}:${exp}`;
  const sig = crypto.createHmac("sha256", signingKey()).update(raw).digest("hex");
  return {
    token: `${subject}.${exp}.${sig}`,
    expires_at: exp,
    subject,
    key_version: KEY_VERSION,
  };
}

export function validateToken(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return { ok: false as const, error: "malformed" };
    }
    const [subject, expS, sig] = parts;
    const exp = Number(expS);
    if (!subject || Number.isNaN(exp) || !sig) {
      return { ok: false as const, error: "malformed" };
    }
    const raw = `${subject}:${exp}`;
    const expected = crypto.createHmac("sha256", signingKey()).update(raw).digest("hex");
    if (expected.length !== sig.length) {
      return { ok: false as const, error: "bad_signature" };
    }
    if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
      return { ok: false as const, error: "bad_signature" };
    }
    if (exp < Math.floor(Date.now() / 1000)) {
      return { ok: false as const, error: "expired" };
    }
    return { ok: true as const, subject, expires_at: exp };
  } catch {
    return { ok: false as const, error: "malformed" };
  }
}
