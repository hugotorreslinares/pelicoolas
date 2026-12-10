import { defineMiddleware } from "astro:middleware";
import { LOCALE_COOKIE, resolveLocale } from "@/i18n";
import { isSpanishPath, stripLocalePrefix } from "@/lib/localePath";

/**
 * Google's own auth/identity domains are wildcarded broadly on purpose: the
 * Google sign-in popup flow (accounts.google.com, apis.google.com), the
 * Firebase Auth/Firestore REST + streaming endpoints (*.googleapis.com), and
 * the signed-in user's own Google profile photo (*.googleusercontent.com,
 * served from lh3/lh4/... subdomains) span several subdomains that aren't
 * worth enumerating individually — a stricter CSP here risks silently
 * breaking login, which is core functionality.
 */
// Playwright E2E only (see tests-e2e/) — the browser needs to reach the
// local Auth/Firestore emulators directly. Never set in dev or production,
// so this stays an empty string (and the CSP unchanged) everywhere else.
const emulatorConnectSrc =
  import.meta.env.PUBLIC_USE_FIREBASE_EMULATOR === "true"
    ? " http://127.0.0.1:9099 http://127.0.0.1:8080"
    : "";

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://apis.google.com",
  "style-src 'self' 'unsafe-inline'",
  // blob: is needed for the rendered badge-share preview (Canvas -> Blob ->
  // object URL, shown in <img> before the user shares/downloads it).
  "img-src 'self' https://image.tmdb.org https://i.ytimg.com https://*.googleusercontent.com data: blob:",
  "font-src 'self' data:",
  // Sentry's browser SDK creates its event-sender as a blob: Worker — without
  // worker-src, CSP falls back to script-src (self + specific hosts only,
  // no blob:) and silently drops it: errors are captured client-side
  // (visible in the console as `__sentry_captured__: true`) but never
  // actually leave the browser, so nothing shows up in Sentry.
  "worker-src 'self' blob:",
  `connect-src 'self' https://*.googleapis.com https://vitals.vercel-insights.com https://*.vercel-insights.com https://*.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io${emulatorConnectSrc}`,
  "frame-src https://*.firebaseapp.com https://accounts.google.com https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const onRequest = defineMiddleware(async (context, next) => {
  // A rewrite re-enters this middleware with the same locals — the locale
  // chosen on the first pass (/es/... means Spanish) must survive it.
  context.locals.locale ??= resolveLocale(
    context.cookies.get(LOCALE_COOKIE)?.value,
    context.request.headers.get("accept-language"),
  );

  const { pathname, search } = new URL(context.request.url);
  context.locals.requestPath ??= pathname;
  const isSpanishPage =
    isSpanishPath(pathname) && !pathname.startsWith("/es/api");
  if (isSpanishPage) context.locals.locale = "es";

  const response = await (isSpanishPage
    ? next(stripLocalePrefix(pathname) + search)
    : next());
  response.headers.set("Content-Security-Policy", CSP);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  return response;
});
