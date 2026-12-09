import { Fragment, useEffect, useState } from "react";
import { ChevronRightIcon } from "lucide-react";
import {
  TRAIL_REFRESH_EVENT,
  advanceTrail,
  labelFromTitle,
  readTrail,
  writeTrail,
  type Crumb,
} from "@/lib/navTrail";
import { getDictionary, type Locale } from "@/i18n";

/** The last few pages visited, so the visitor can step back to any of them. */
export function NavTrail({ locale }: { readonly locale: Locale }) {
  const t = getDictionary(locale).nav;
  const [trail, setTrail] = useState<readonly Crumb[]>([]);

  useEffect(() => {
    const record = () => {
      const href = `${location.pathname}${location.search}`;
      const label =
        location.pathname === "/"
          ? t.trailHome
          : labelFromTitle(document.title);
      const next = advanceTrail(readTrail(sessionStorage), { href, label });
      writeTrail(sessionStorage, next);
      setTrail(next);
    };
    record();
    window.addEventListener(TRAIL_REFRESH_EVENT, record);
    // Back/forward can restore a page from the bfcache without re-running scripts.
    window.addEventListener("pageshow", record);
    return () => {
      window.removeEventListener(TRAIL_REFRESH_EVENT, record);
      window.removeEventListener("pageshow", record);
    };
  }, [t.trailHome]);

  // The row's height is reserved up front so the content below doesn't jump
  // when the trail appears after hydration.
  return (
    <div className="mb-3 min-h-6">
      {trail.length >= 2 && (
        <nav aria-label={t.trailLabel}>
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm text-muted-foreground">
            {trail.map((crumb, index) => {
              const current = index === trail.length - 1;
              return (
                <Fragment key={crumb.href}>
                  {index > 0 && (
                    <li aria-hidden="true">
                      <ChevronRightIcon
                        className="size-3.5"
                        strokeWidth={1.5}
                      />
                    </li>
                  )}
                  <li className="min-w-0">
                    {current ? (
                      <span
                        aria-current="page"
                        className="block max-w-48 truncate text-foreground"
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <a
                        href={crumb.href}
                        className="focus-ring block max-w-40 truncate rounded-sm hover:text-foreground"
                      >
                        {crumb.label}
                      </a>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </nav>
      )}
    </div>
  );
}
