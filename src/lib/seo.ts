export interface Crumb {
  readonly name: string;
  readonly url: string;
}

/** schema.org BreadcrumbList — the trail Google can show instead of the raw URL. */
export function breadcrumbJsonLd(crumbs: readonly Crumb[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** `<` is escaped so a title or overview shaped like `</script>` can't end the tag early. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** "Fight Club (1999) — Pelicoolas": the year tells remakes and namesakes apart. */
export function titleWithYear(name: string, year: number | null): string {
  return year ? `${name} (${year}) — Pelicoolas` : `${name} — Pelicoolas`;
}

/** ISO 8601 duration, the format schema.org's `duration` expects. */
export function isoDuration(minutes: number): string {
  return `PT${minutes}M`;
}
