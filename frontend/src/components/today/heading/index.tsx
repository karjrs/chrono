import { Button } from "@components/common/ui/button";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TodayHeadingProps } from "./types";

export const TodayHeading = ({
  heading,
  sub,
  scope,
  onOpen,
  steps,
}: TodayHeadingProps) => {
  const t = useTranslations("today.range");

  const title = (
    <h1 className="h-12 text-center">
      <button
        type="button"
        aria-label={t("change", { heading, sub })}
        onClick={onOpen}
        className="rounded-field px-8.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="relative inline-block font-display text-2xl leading-7 font-semibold">
          {heading}
          <CalendarDays
            aria-hidden
            size={18}
            strokeWidth={2.2}
            className="absolute top-1 left-full ml-1.5 text-muted-foreground"
          />
        </span>
        <span className="block text-sm leading-5 font-semibold whitespace-nowrap text-muted-foreground">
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
