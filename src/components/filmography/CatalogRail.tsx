import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { getDictionary, type Locale } from "@/i18n";

interface CatalogRailProps {
  readonly locale: Locale;
  readonly title: string;
  readonly children: React.ReactNode;
}

const SCROLL_STEP = 0.85; // share of the visible width per arrow click

/** A titled, horizontally scrolling row of cards with edge arrows. */
export function CatalogRail({ locale, title, children }: CatalogRailProps) {
  const t = getDictionary(locale).suggestions;
  const scroller = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  function scrollByPage(direction: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: direction * el.clientWidth * SCROLL_STEP,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <section className="group/rail space-y-3">
      <h2 className="text-lg font-medium">{title}</h2>
      <div className="relative">
        <div
          ref={scroller}
          onScroll={measure}
          className="flex snap-x gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </div>
        <RailArrow
          side="left"
          visible={canScroll.left}
          label={t.scrollLeft}
          onClick={() => scrollByPage(-1)}
        />
        <RailArrow
          side="right"
          visible={canScroll.right}
          label={t.scrollRight}
          onClick={() => scrollByPage(1)}
        />
      </div>
    </section>
  );
}

function RailArrow({
  side,
  visible,
  label,
  onClick,
}: {
  readonly side: "left" | "right";
  readonly visible: boolean;
  readonly label: string;
  readonly onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
      // Centered on the poster, not on the caption below it. Hover-capable
      // screens only: touch users swipe.
      className={`focus-ring absolute top-[calc(50%-1.5rem)] hidden size-10 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-opacity duration-150 hover:bg-muted [@media(hover:hover)]:flex ${
        side === "left" ? "left-2" : "right-2"
      } ${
        visible
          ? "opacity-0 group-focus-within/rail:opacity-100 group-hover/rail:opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </button>
  );
}
