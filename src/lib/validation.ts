/**
 * Validación segura de entradas (OWASP: injection, XSS, límites).
 * No usar nunca user input sin validar en HTML o eval.
 */

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 2000;
const MAX_INTRO = 5000;
const MAX_URL = 2048;
const MAX_PREVIEW_URL = 2048;

const SAFE_URL_REGEX = /^https:\/\/[a-zA-Z0-9][-a-zA-Z0-9.]*[a-zA-Z0-9](\/[-a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=]*)?$/i;
/** Rutas de imágenes subidas: /previews/ + nombre seguro (letras, números, guión, punto solo para extensión) */
const SAFE_PREVIEW_PATH_REGEX = /^\/previews\/[a-zA-Z0-9_-]+\.(jpe?g|png|webp)$/i;

export function isValidHttpsUrl(url: unknown): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL) return false;
  return SAFE_URL_REGEX.test(trimmed);
}

export function isValidPreviewUrl(url: unknown): boolean {
  if (url === null || url === undefined || url === "") return true;
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return true;
  if (trimmed.length > MAX_PREVIEW_URL) return false;
  if (SAFE_PREVIEW_PATH_REGEX.test(trimmed)) return true;
  return SAFE_URL_REGEX.test(trimmed);
}

export function sanitizeTitle(value: unknown): string {
  const s = typeof value === "string" ? value.trim() : "";
  return s.slice(0, MAX_TITLE);
}

export function sanitizeDescription(value: unknown): string {
  const s = typeof value === "string" ? value.trim() : "";
  return s.slice(0, MAX_DESCRIPTION);
}

export function sanitizeIntro(value: unknown): string {
  const s = typeof value === "string" ? value.trim() : "";
  return s.slice(0, MAX_INTRO);
}

export function normalizeUrl(value: unknown): string {
  const s = typeof value === "string" ? value.trim() : "";
  const normalized = s.replace(/\/+$/, "") || "";
  return normalized.slice(0, MAX_URL);
}
