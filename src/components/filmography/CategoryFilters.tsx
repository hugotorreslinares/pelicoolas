import { cn } from "@/lib/utils";
import {
  SUGGESTION_CATEGORIES,
  SUGGESTION_DECADES,
  categoryLabel,
  findSuggestionCategory,
  subcategoryLabel,
  type SuggestionSelection,
} from "@/lib/suggestionCategories";
import { getDictionary, type Locale } from "@/i18n";

interface CategoryFiltersProps {
  readonly locale: Locale;
  readonly selection: SuggestionSelection;
  readonly onChange: (selection: SuggestionSelection) => void;
  /** Label of the tab that clears the genre ("For you", "All"…). */
  readonly allLabel: string;
  /** Show the decade picker even when no genre is chosen. */
  readonly decadeAlways?: boolean;
}

/** Genre tabs, the chosen genre's subcategories and a decade picker. */
export function CategoryFilters({
  locale,
  selection,
  onChange,
  allLabel,
  decadeAlways = false,
}: CategoryFiltersProps) {
  const t = getDictionary(locale).suggestions;
  const category =
    selection.genreId === null
      ? undefined
      : findSuggestionCategory(selection.genreId);

  return (
    <nav aria-label={t.categoriesLabel} className="space-y-3">
      <div className={cn("flex gap-1 border-b", WRAP_ROW)}>
        <Tab
          selected={selection.genreId === null}
          onClick={() =>
            onChange({ ...selection, genreId: null, keywordId: null })
          }
        >
          {allLabel}
        </Tab>
        {SUGGESTION_CATEGORIES.map((c) => (
          <Tab
            key={c.genreId}
            selected={selection.genreId === c.genreId}
            onClick={() =>
              onChange({ ...selection, genreId: c.genreId, keywordId: null })
            }
          >
            {categoryLabel(c, locale)}
          </Tab>
        ))}
      </div>
      {category && (
        <div
          role="group"
          aria-label={t.subcategoriesLabel(categoryLabel(category, locale))}
          className={cn("flex gap-2", WRAP_ROW)}
        >
          <SubChip
            selected={selection.keywordId === null}
            onClick={() => onChange({ ...selection, keywordId: null })}
          >
            {t.allSubcategories}
          </SubChip>
          {category.subs.map((sub) => (
            <SubChip
              key={sub.keywordId}
              selected={selection.keywordId === sub.keywordId}
              onClick={() =>
                onChange({ ...selection, keywordId: sub.keywordId })
              }
            >
              {subcategoryLabel(sub, locale)}
            </SubChip>
          ))}
        </div>
      )}
      {(category || decadeAlways) && (
        <DecadePicker
          locale={locale}
          decade={selection.decade}
          onChange={(decade) => onChange({ ...selection, decade })}
        />
      )}
    </nav>
  );
}

// One-line, swipeable rows. The mask fades the clipped right edge so a
// cut-off item reads as "more this way" instead of a layout bug.
const SCROLL_ROW =
  "overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]";

// Tabs and subcategories: on desktop they wrap onto as many rows as needed so
// every option is visible; on phones they stay one swipeable row.
const WRAP_ROW =
  "md:flex-wrap max-md:overflow-x-auto max-md:[-ms-overflow-style:none] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden max-md:[mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)]";

function Tab({
  selected,
  onClick,
  children,
}: {
  readonly selected: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "focus-ring relative h-10 shrink-0 rounded-md px-3 text-sm whitespace-nowrap transition-colors duration-150",
        selected
          ? "font-medium text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** Segmented "All years / 80s / 90s…" control — quieter than the chips above it. */
function DecadePicker({
  locale,
  decade,
  onChange,
}: {
  readonly locale: Locale;
  readonly decade: number | null;
  readonly onChange: (decade: number | null) => void;
}) {
  const t = getDictionary(locale).suggestions;
  const options: readonly { value: number | null; label: string }[] = [
    { value: null, label: t.allDecades },
    ...SUGGESTION_DECADES.map((d) => ({ value: d, label: t.decadeLabel(d) })),
  ];
  return (
    <div
      role="group"
      aria-label={t.decadesLabel}
      className={cn("flex", SCROLL_ROW)}
    >
      <div className="inline-flex shrink-0 gap-0.5 rounded-lg bg-muted p-0.5">
        {options.map((option) => (
          <button
            key={option.value ?? "all"}
            type="button"
            aria-pressed={decade === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "focus-ring h-7 rounded-md px-3 text-[13px] whitespace-nowrap transition-colors duration-150",
              decade === option.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SubChip({
  selected,
  onClick,
  children,
}: {
  readonly selected: boolean;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "focus-ring h-8 shrink-0 rounded-md px-3 text-[13px] whitespace-nowrap transition-colors duration-150",
        selected
          ? "bg-foreground text-background"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
