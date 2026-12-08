import type { APIRoute } from "astro";
import { getMovieCandidates } from "@/lib/tmdb/movies";
import { TmdbError } from "@/lib/tmdb/client";
import {
  jsonResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
} from "@/lib/api";

export const prerender = false;

const CACHE_SECONDS = 60 * 60 * 24; // 1d — same as /api/movie/[id]/similar

export const GET: APIRoute = async ({ params, request }) => {
  // The suggestions page fans out one request per seed movie (up to 15).
  const limited = rateLimitResponse(request, "movie-candidates", 60, 60_000);
  if (limited) return limited;

  const movieId = Number(params.id);
  if (!Number.isInteger(movieId)) {
    return errorResponse("Invalid movie id", 400);
  }

  try {
    const results = await getMovieCandidates(movieId);
    return jsonResponse({ results }, CACHE_SECONDS);
  } catch (error) {
    if (error instanceof TmdbError) {
      logApiError("movie-candidates", error);
      return errorResponse("TMDB unavailable", 502);
    }
    throw error;
  }
};
