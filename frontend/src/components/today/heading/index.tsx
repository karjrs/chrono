import { cn } from "@utils/helpers/cn";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { SCOPES } from "./consts";
import type { TodayHeadingProps } from "./types";

// design/NaglowekEkranu.dc.html; pressed, it turns into design/ZakresCzasu.dc.html.
export const TodayHeading = ({
  heading,
  sub,
  scope,
  onScope,
}: TodayHeadingProps) => {
  const t = useTranslations("today.range");
  const [picking, setPicking] = useState(false);
  const active = useRef<HTMLButtonElement>(null);

  // The heading button disappears; focus goes to the current range, not the page top.
  useEffect(() => {
    if (picking) active.current?.focus();
  }, [picking]);

  if (picking) {
    return (
      <fieldset
        aria-label={t("label")}
        className="m-0 grid h-12 min-w-0 grid-cols-4 rounded-3xl border-0 bg-card p-0.5 shadow-card"
      >
        {SCOPES.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === scope}
            ref={value === scope ? active : undefined}
            onClick={() => {
              setPicking(false);
              onScope(value);
            }}
            className={cn(
              "h-11 rounded-[22px] text-sm font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              value === scope && "bg-sel text-sel-foreground",
            )}
          >
            {t(`scopes.${value}`)}
          </button>
        ))}
      </fieldset>
    );
  }

  return (
    <h1 className="h-12 text-center">
      <button
        type="button"
        aria-label={t("change", { heading, sub })}
        onClick={() => setPicking(true)}
        className="rounded-field px-[34px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="relative inline-block font-display text-2xl leading-7 font-semibold">
          {heading}
          <ChevronDown
            aria-hidden
            size={16}
            strokeWidth={3}
            className="absolute top-[7px] left-full ml-[5px]"
          />
        </span>
        <span className="block text-sm leading-5 font-semibold text-muted-foreground">
          {sub}
        </span>
      </button>
    </h1>
  );
};
