import { useGaugeNumbers } from "@hooks/entries/useGaugeNumbers";
import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import type { TodayStatsProps } from "./types";

// Up to three numbers under the big clock, in the places picked in Settings.
// One that cannot be counted leaves its place; the same one shows once.
export const TodayStats = ({ numbers, ...period }: TodayStatsProps) => {
  const t = useTranslations("today.numbers");
  const all = useGaugeNumbers(period);
  const items = numbers.show
    ? numbers.slots
        .map((id) => all[id])
        .filter(
          (item, i, list) =>
            item &&
            list.findIndex((other) => other?.join() === item.join()) === i,
        )
    : [];
  if (!items.length) return null;

  return (
    <dl aria-label={t("label")} className="flex text-foreground">
      {items.map((item, i) =>
        item ? (
          <div
            key={item.join()}
            className={cn(
              "flex min-w-0 flex-1 flex-col-reverse px-1.5 text-center",
              i > 0 && "border-l border-foreground/16",
            )}
          >
            <dt className="text-note leading-4.5 font-medium text-muted-foreground">
              {item[1]}
            </dt>
            <dd className="-mx-1.25 truncate font-display text-stat leading-6 font-semibold">
              {item[0]}
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );
};
