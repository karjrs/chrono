import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { useSpanText } from "@hooks/entries/useSpanText";
import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { aloud } from "@utils/helpers/formatMinutes";
import { Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesDayProps } from "./types";

const R = 15.75;
const ROUND = 2 * Math.PI * R;

// One day: its header stays under the page header while its entries show.
export const EntriesDay = ({
  title,
  sub,
  minutes,
  parts,
  entries,
  onOpen,
  onEdit,
  onMore,
}: EntriesDayProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entries");
  const spanText = useSpanText();
  const sum = formatMinutes(minutes);
  let from = 0;

  return (
    <section aria-label={aloud(`${title}, ${sub}`)} className="text-foreground">
      <h2 className="sticky top-[calc(max(--spacing(2),env(safe-area-inset-top))+--spacing(12))] z-20 -mx-5 bg-background px-5 pt-2.5 pb-2">
        <button
          type="button"
          aria-label={aloud(t("day.open", { title, sub, sum }))}
          onClick={onOpen}
          className="flex min-h-11 w-full items-center gap-3 rounded-field text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <svg
            aria-hidden
            viewBox="0 0 36 36"
            fill="none"
            className="size-9 shrink-0 -rotate-90"
          >
            <circle
              cx={18}
              cy={18}
              r={R}
              strokeWidth={4.5}
              className="stroke-track"
            />
            {parts.map(({ category, share }) => {
              const start = from;
              from = Math.min(1, from + share);
              return (
                <circle
                  key={category}
                  cx={18}
                  cy={18}
                  r={R}
                  strokeWidth={4.5}
                  strokeDasharray={`${(from - start) * ROUND} ${ROUND}`}
                  strokeDashoffset={-start * ROUND}
                  style={{ stroke: `var(--cat-${category})` }}
                />
              );
            })}
          </svg>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-unit leading-6 font-semibold">
              {title}
            </span>
            <span className="block text-note leading-4.5 font-semibold text-muted-foreground">
              {sub}
            </span>
          </span>
          <span className="shrink-0 text-sm leading-5 font-semibold text-muted-foreground">
            {sum}
          </span>
        </button>
      </h2>
      {entries.length > 0 && (
        <ul className="rounded-row bg-card py-1 shadow-lift">
          {entries.map((entry, i) => {
            const time = formatMinutes(entry.minutes);
            const note = [spanText(entry), entry.note]
              .filter(Boolean)
              .join(", ");
            return (
              <li
                key={`${entry.id}${entry.part ?? ""}`}
                className={cn(
                  "ml-3 flex items-start",
                  i > 0 && "border-t border-track",
                )}
              >
                <button
                  type="button"
                  aria-label={aloud(t("day.edit", { name: entry.name, time }))}
                  onClick={() => onEdit(entry)}
                  className="flex min-h-13 min-w-0 flex-1 items-start gap-3 rounded-field py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <CategoryMark
                    category={entry.category}
                    size={28}
                    solid
                    className="my-0.5"
                  />
                  <span className={cn("min-w-0 flex-1", !note && "pt-1")}>
                    <span className="block truncate text-body leading-5 font-bold">
                      {entry.name}
                    </span>
                    {note && (
                      <span className="line-clamp-2 text-sm leading-5 font-medium text-muted-foreground">
                        {note}
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-body leading-5 font-bold tabular-nums",
                      !note && "pt-1",
                    )}
                  >
                    {time}
                  </span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("row.more", { name: entry.name })}
                  onClick={() => onMore(entry)}
                  className="mt-1 mr-0.5"
                >
                  <Ellipsis aria-hidden className="rotate-90" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
