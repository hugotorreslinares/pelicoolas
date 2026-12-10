import type { z } from "zod";
import { cachedTmdb } from "./cache";

// Overridable only by the Playwright E2E harness (tests-e2e/), which points
// this at a local fixture server instead of the real TMDB API — never set
// in dev or production.
const TMDB_BASE_URL =
  import.meta.env.TMDB_API_BASE_URL || "https://api.themoviedb.org/3";

export class TmdbError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/**
 * Status for a page whose TMDB lookup failed: 404 only when TMDB itself says
 * the id does not exist, 502 for anything else (outage, bad payload), so a
 * transient upstream error is never indexed as a missing page.
 */
export function statusForTmdbError(error: unknown): 404 | 502 {
  return error instanceof TmdbError && error.status === 404 ? 404 : 502;
}

export async function tmdbFetch<T>(
  path: string,
  schema: z.ZodType<T>,
  params?: Record<string, string>,
): Promise<T> {
  const apiKey = import.meta.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new TmdbError("TMDB_API_KEY is not configured");
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    url.searchParams.set(key, value);
  }

  // The raw JSON is what gets cached (not the parsed value): two callers
  // can hit the same URL with different schemas, and each must get its own
  // parse of it.
  const json = await cachedTmdb(url.toString(), async () => {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new TmdbError(
        `TMDB request failed: ${response.status} ${path}`,
        response.status,
      );
    }
    return (await response.json()) as unknown;
  });

  const result = schema.safeParse(json);
  if (!result.success) {
    throw new TmdbError(
      `TMDB response shape changed: ${path}: ${result.error.message}`,
    );
  }
  return result.data;
}
