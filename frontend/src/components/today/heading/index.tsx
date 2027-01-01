import { Button } from "@components/common/ui/button";
import { cn } from "@utils/helpers/cn";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { SCOPES } from "./consts";
import type { TodayHeadingProps } from "./types";

export const TodayHeading = ({
  heading,
  sub,
  scope,
  onScope,
  steps,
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
              "h-11 rounded-row text-sm font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              value === scope && "bg-sel text-sel-foreground",
            )}
          >
            {t(`scopes.${value}`)}
          </button>
        ))}
      </fieldset>
    );
  }

  const title = (
    <h1 className="h-12 text-center">
      <button
        type="button"
        aria-label={t("change", { heading, sub })}
        onClick={() => setPicking(true)}
        className="rounded-field px-8.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="relative inline-block font-display text-2xl leading-7 font-semibold">
          {heading}
          <ChevronDown
            aria-hidden
            size={16}
            strokeWidth={3}
            className="absolute top-1.75 left-full ml-1.25"
          />
        </span>
        <span className="block text-sm leading-5 font-semibold text-muted-foreground">
          {sub}
        </span>
      </button>
    </h1>
  );
  if (!steps) return title;

  return (
    <div className="mx-auto grid w-full max-w-75.5 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(`previous.${scope}`)}
        onClick={steps.onPrevious}
      >
        <ChevronLeft aria-hidden size={18} strokeWidth={2.4} />
      </Button>
      {title}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(`next.${scope}`)}
        disabled={steps.atEnd}
        onClick={steps.onNext}
      >
        <ChevronRight aria-hidden size={18} strokeWidth={2.4} />
      </Button>
    </div>
  );
};
