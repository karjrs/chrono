import { CategoryMark } from "@components/category/mark";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { calm } from "@utils/helpers/calm";
import { pickVars } from "@utils/helpers/categoryVars";
import { cn } from "@utils/helpers/cn";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef } from "react";
import type { EntriesFilterProps } from "./types";

const PILL =
  "flex h-11 shrink-0 items-center gap-2 rounded-full text-sm font-bold whitespace-nowrap shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// A picked category moves to the front; the pills glide to their new places.
export const EntriesFilter = ({
  categories,
  picked,
  onChange,
}: EntriesFilterProps) => {
  const t = useTranslations("entries.filter");
  const { name } = useCategoryInfo();
  const row = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, number>>(undefined);
  const order = [
    ...picked,
    ...categories.filter((category) => !picked.includes(category)),
  ];
  const short = picked.length > 2;

  const change = (next: typeof picked) => {
    const box = row.current;
    if (box)
      before.current = new Map(
        [...box.querySelectorAll<HTMLElement>("[data-pill]")].map((el) => [
          el.dataset.pill ?? "",
          el.getBoundingClientRect().left,
        ]),
      );
    onChange(next);
  };
  useLayoutEffect(() => {
    const box = row.current;
    const was = before.current;
    before.current = undefined;
    if (!box || !was) return;
    box.scrollLeft = 0;
    if (calm()) return;
    for (const el of box.querySelectorAll<HTMLElement>("[data-pill]")) {
      const moved =
        (was.get(el.dataset.pill ?? "") ?? 0) - el.getBoundingClientRect().left;
      if (moved)
        el.animate?.(
          [{ transform: `translateX(${moved}px)` }, { transform: "none" }],
          { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
    }
  });

  return (
    <fieldset
      aria-label={t("label")}
      className="-mx-5 flex min-w-0 gap-2 overflow-x-auto border-0 px-5 py-2"
    >
      {/* Stays put while the rest scrolls. */}
      <button
        type="button"
        aria-pressed={!picked.length}
        onClick={() => picked.length && change([])}
        className={cn(
          PILL,
          "sticky left-0 z-1 px-4",
          picked.length
            ? "bg-card text-foreground"
            : "bg-sel text-sel-foreground",
        )}
      >
        {t(picked.length ? "clear" : "all")}
      </button>
      <div ref={row} className="flex gap-2">
        {order.map((category) => {
          const on = picked.includes(category);
          return (
            <button
              key={category}
              type="button"
              data-pill={category}
              aria-pressed={on}
              aria-label={
                on ? t("remove", { name: name(category) }) : name(category)
              }
              onClick={() =>
                change(
                  on
                    ? picked.filter((value) => value !== category)
                    : [...picked, category],
                )
              }
              style={pickVars(category)}
              className={cn(
                PILL,
                "pl-2.25 transition-colors duration-300",
                on
                  ? "bg-pick pr-3 text-pick-foreground"
                  : "bg-card pr-4 text-foreground",
              )}
            >
              <CategoryMark category={category} size={26} solid />
              {!(on && short) && name(category)}
              {on && <X aria-hidden size={16} strokeWidth={2.4} />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
