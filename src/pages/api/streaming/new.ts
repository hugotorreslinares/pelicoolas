import type { APIRoute } from "astro";
import { getNewOnStreaming } from "@/lib/tmdb/movies";
import { TmdbError } from "@/lib/tmdb/client";
import { resolveWatchRegion } from "@/lib/region";
import {
  jsonResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
} from "@/lib/api";

export const prerender = false;

const CACHE_SECONDS = 60 * 60 * 6; // 6h — availability changes daily at most

export const GET: APIRoute = async ({ request }) => {
  const limited = rateLimitResponse(request, "streaming-new", 30, 60_000);
  if (limited) return limited;

  // Region lives in the querystring so Vercel's shared CDN cache stays
  // correct per region (same reasoning as /api/movie/[id]).
  const regionParam = new URL(request.url).searchParams.get("region");
  const region =
    regionParam && /^[A-Za-z]{2}$/.test(regionParam)
      ? regionParam.toUpperCase()
      : resolveWatchRegion(request.headers.get("accept-language"));

  try {
    const results = await getNewOnStreaming(region);
    return jsonResponse({ results }, CACHE_SECONDS);
  } catch (error) {
    if (error instanceof TmdbError) {
      logApiError("streaming-new", error);
      return errorResponse("TMDB unavailable", 502);
    }
    throw error;
  }
};
