/**
 * Rate limit en memoria por IP (protección brute-force en login).
 * En producción con múltiples instancias considerar Redis o similar.
 */

import type { NextRequest } from "next/server";

const windowMs = 15 * 60 * 1000; // 15 min
const maxAttempts = 5;

const attempts = new Map<string, { count: number; resetAt: number }>();

function getClientId(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  if (forwarded) return forwarded.split(",")[0].trim();
  if (realIp) return realIp;
  return "unknown";
}

export function isLoginRateLimited(request: NextRequest): boolean {
  const id = getClientId(request);
  const now = Date.now();
  const entry = attempts.get(id);
  if (!entry) return false;
  if (now >= entry.resetAt) {
    attempts.delete(id);
    return false;
  }
  return entry.count >= maxAttempts;
}

export function recordLoginAttempt(request: NextRequest, success: boolean): void {
  const id = getClientId(request);
  const now = Date.now();
  if (success) {
    attempts.delete(id);
    return;
  }
  const entry = attempts.get(id);
  if (!entry) {
    attempts.set(id, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (now >= entry.resetAt) {
    attempts.set(id, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
}
