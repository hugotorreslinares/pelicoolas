import type { APIRoute } from "astro";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { loadInter, loadLimelight } from "@/lib/ogFonts";

export const prerender = false;

const WIDTH = 1200;
const HEIGHT = 630;
const CACHE_SECONDS = 60 * 60 * 24 * 7; // static copy — a week at the CDN

const TAGLINE = {
  en: "Track the filmographies of the actors and directors you follow",
  es: "Sigue las filmografías de los actores y directores que te gustan",
} as const;

// Plain satori-element tree, not JSX — API routes are .ts files.
function el(type: string, props: Record<string, unknown>, children?: unknown) {
  return { type, props: { ...props, children } };
}

/** Default share card for pages without a poster or photo of their own. */
export const GET: APIRoute = async ({ url }) => {
  const lang = url.searchParams.get("lang") === "es" ? "es" : "en";
  const [fonts, brandFont] = await Promise.all([loadInter(), loadLimelight()]);

  const root = el(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 96px",
        backgroundColor: "#18181b",
        fontFamily: "Inter",
      },
    },
    [
      el(
        "div",
        {
          style: {
            fontFamily: "Limelight",
            fontSize: 96,
            color: "#fda000",
            letterSpacing: 4,
          },
        },
        "PELICOOLAS",
      ),
      el(
        "div",
        {
          style: {
            marginTop: 24,
            fontSize: 48,
            lineHeight: 1.25,
            color: "#fafafa",
            maxWidth: 900,
          },
        },
        TAGLINE[lang],
      ),
      el(
        "div",
        { style: { marginTop: 40, fontSize: 28, color: "#a1a1aa" } },
        "pelicoolas.com",
      ),
    ],
  );

  const svg = await satori(root as never, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: "Inter", data: fonts.regular, weight: 400 as const },
      { name: "Inter", data: fonts.bold, weight: 700 as const },
      { name: "Limelight", data: brandFont, weight: 400 as const },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate`,
    },
  });
};
