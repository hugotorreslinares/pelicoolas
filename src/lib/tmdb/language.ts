/**
 * TMDB text (overviews, biographies, titles, genre names) comes back in the
 * language asked for. "es-MX" is the Latin American Spanish track — "El club
 * de la pelea" rather than the Spain track's "El club de la lucha" — which
 * fits this app's audience better than plain "es".
 */
export type TmdbLanguage = "en" | "es";

const TAGS: Readonly<Record<TmdbLanguage, string>> = {
  en: "en-US",
  es: "es-MX",
};

export function tmdbLanguageTag(language: TmdbLanguage): string {
  return TAGS[language];
}
