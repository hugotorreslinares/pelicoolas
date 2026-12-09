/**
 * The last few pages a visitor moved through, so they can step back to
 * where they were. Pages here are plain full-page navigations, so the trail
 * lives in sessionStorage and is advanced once per page load.
 */
export interface Crumb {
  /** Path + query, always same-origin. */
  readonly href: string;
  readonly label: string;
}

export const MAX_CRUMBS = 4;
/** Fired when the current page's URL or title changed without a page load. */
export const TRAIL_REFRESH_EVENT = "pelicoolas:trail-refresh";
const STORAGE_KEY = "pelicoolas:nav-trail";

/**
 * Adds the page being viewed to the trail. Revisiting a page already in the
 * trail means the visitor went back to it, so everything after it drops;
 * reloading the current page only refreshes its label.
 */
export function advanceTrail(
  trail: readonly Crumb[],
  current: Crumb,
  max = MAX_CRUMBS,
): readonly Crumb[] {
  const at = trail.findIndex((c) => c.href === current.href);
  const next =
    at === -1
      ? [...trail, current]
      : [...trail.slice(0, at), { ...trail[at], label: current.label }];
  return next.slice(-max);
}

/** "Name — Pelicoolas" -> "Name"; leaves other titles alone. */
export function labelFromTitle(title: string): string {
  return title.replace(/\s+[—–|-]\s+Pelicoolas\s*$/, "").trim() || "Pelicoolas";
}

function isCrumb(value: unknown): value is Crumb {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Crumb).href === "string" &&
    (value as Crumb).href.startsWith("/") &&
    !(value as Crumb).href.startsWith("//") && // protocol-relative = off-site
    typeof (value as Crumb).label === "string"
  );
}

export function readTrail(storage: Pick<Storage, "getItem">): readonly Crumb[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter(isCrumb).slice(-MAX_CRUMBS)
      : [];
  } catch {
    // Corrupt or unavailable storage: start a fresh trail.
    return [];
  }
}

export function writeTrail(
  storage: Pick<Storage, "setItem">,
  trail: readonly Crumb[],
): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(trail));
  } catch {
    // Private mode / quota: the trail just won't persist across pages.
  }
}
