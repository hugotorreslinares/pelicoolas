// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";
import sentry from "@sentry/astro";
import { existsSync } from "node:fs";
import { join } from "node:path";

// satori (used by the OG-image route) loads harfbuzzjs' hb.wasm via a
// dynamic fs read for text shaping — @vercel/nft's static trace can't see
// that path, so without explicitly including it the file is silently
// missing from the deployed function and the route 500s at request time.
// harfbuzzjs isn't a direct dependency (only satori's), so it isn't
// `require.resolve`-able from here — looked up where Bun installs it
// instead, robust to the exact version satori pins.
function findHarfbuzzWasm() {
  // Bun instala harfbuzzjs (dependencia de satori) en node_modules/harfbuzzjs,
  // o dentro de satori si hay otra versión en la raíz.
  const candidates = [
    "./node_modules/harfbuzzjs/hb.wasm",
    "./node_modules/satori/node_modules/harfbuzzjs/hb.wasm",
  ];
  const found = candidates.find((path) =>
    existsSync(join(process.cwd(), path)),
  );
  if (!found) {
    throw new Error(
      "harfbuzzjs/hb.wasm not found in node_modules — did satori's dependency change?",
    );
  }
  return found;
}

// Sourcemap upload (org/project/authToken) only runs when SENTRY_AUTH_TOKEN
// is set — without it the integration still captures errors via
// PUBLIC_SENTRY_DSN, it just skips the upload step. Keeps local dev and any
// fork of this repo buildable without Sentry credentials.
//
// bundleSizeOptimizations.excludeTracing + replaysSessionSampleRate/
// replaysOnErrorSampleRate: 0 tree-shake browserTracingIntegration and the
// Session Replay integration out of the client bundle — neither is used
// (no APM, no replay), but @sentry/astro bundles both by default regardless
// of whether tracesSampleRate/replay options are set. Session Replay alone
// was the bulk of a ~271kB client chunk.
const sentryClientOptions = {
  bundleSizeOptimizations: { excludeTracing: true },
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,
};
const sentryIntegration = sentry(
  process.env.SENTRY_AUTH_TOKEN
    ? {
        org: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        telemetry: false,
        ...sentryClientOptions,
      }
    : { telemetry: false, ...sentryClientOptions },
);

// https://astro.build/config
export default defineConfig({
  output: "server",
  // Needed to build absolute canonical/Open Graph URLs (Astro.site) —
  // without it those tags would silently emit relative/broken URLs.
  site: "https://pelicoolas.com",
  integrations: [react(), sentryIntegration],

  vite: {
    plugins: [tailwindcss()],
    define: {
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
    ssr: {
      // satori's wasm-based fallback and @resvg/resvg-js' native addon both
      // do dynamic `require()` calls that break once esbuild inlines them
      // into the ESM serverless bundle ("Dynamic require of 'x' is not
      // supported" — this is what sank the @vercel/og-based version of this
      // route first). Keeping them external makes Vercel's build trace them
      // via node_modules instead, where a plain `require()` works under Node.
      external: ["satori", "@resvg/resvg-js"],
    },
    build: {
      // Firebase alone is ~500kB minified; that's inherent to the SDK, not
      // something split further without swapping it out. The warning below
      // was useful to *find* the mixed-in bloat (fixed via manualChunks) —
      // now that it's isolated in its own cacheable chunk, silence it.
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          // Firebase (auth + firestore + app) was landing in the same shared
          // chunk as unrelated UI code (button.tsx), producing a >500kB blob
          // that every page paid for regardless of whether it touched Firebase.
          // Isolating it: separately cacheable, and its own size is visible.
          manualChunks(id) {
            if (
              id.includes("node_modules/firebase") ||
              id.includes("node_modules/@firebase")
            ) {
              return "firebase";
            }
          },
        },
      },
    },
  },

  adapter: vercel({
    includeFiles: [findHarfbuzzWasm()],
  }),
});
