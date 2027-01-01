import { useTranslations } from "next-intl";
import type { TodayViewHeadingProps } from "./types";

export const TodayViewHeading = ({
  heading,
  active,
  count,
  onNext,
  category,
}: TodayViewHeadingProps) => {
  const t = useTranslations("today.views");
  const dot = (on: boolean) =>
    category
      ? `color-mix(in srgb, var(--cat-${category}) ${on ? "55%, var(--foreground)" : "45%, var(--background)"})`
      : on
        ? "var(--foreground)"
        : "var(--tick)";

  return (
    <div className="mt-0.5 flex h-8 items-center justify-between">
      <h2
        aria-live="polite"
        className="text-sm leading-5 font-semibold text-muted-foreground"
      >
        {heading}
      </h2>
      <button
        type="button"
        aria-label={t("next", { heading })}
        onClick={onNext}
        className="-my-1.5 -mr-1.5 flex h-11 min-w-11 items-center justify-end gap-1.75 rounded-full px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {Array.from({ length: count }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
            key={i}
            aria-hidden
            style={{ backgroundColor: dot(i === active) }}
            className="size-1.5 rounded-full transition-colors duration-420 motion-reduce:transition-none"
          />
        ))}
      </button>
    </div>
  );
};
