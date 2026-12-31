import { AccountRow } from "@components/account/row";
import { CATEGORY_COLORS } from "@components/category/consts";
import { Badge } from "@components/common/ui/badge";
import { EntriesRow } from "@components/entries/row";
import { categoryStats } from "@utils/helpers/categoryStats";
import { cn } from "@utils/helpers/cn";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate } from "@utils/helpers/localDate";
import { SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { TodayPreviewChart } from "./chart";
import { TodayPreviewTile } from "./tile";
import type { TodayPreviewProps } from "./types";

export const TodayPreview = ({
  category,
  scope,
  period,
  today,
  settings,
  entries,
  wide,
  minutes,
  goal,
  rank,
  onEdit,
  onMore,
}: TodayPreviewProps) => {
  const t = useTranslations("today.preview");
  const tToday = useTranslations("today");
  const tCategory = useTranslations("common.categories");
  const locale = useLocale();
  const plan = settings.planMinutes[category];
  const daysPerWeek = settings.daysPerWeek[category];
  const stats = categoryStats({
    entries: wide,
    category,
    scope,
    period,
    today,
    weekStart: settings.weekStart,
    plan,
    daysPerWeek,
  });
  const live = today >= period.from && today <= period.to;
  const diff = goal - minutes;
  const status =
    diff > 0
      ? t(live ? "left" : "missed", { time: formatMinutes(diff) })
      : diff === 0
        ? t("exact")
        : t("over", { time: formatMinutes(-diff) });
  const mine = entries.filter((entry) => entry.category === category);
  const meanDiff = stats.mean - stats.meanBefore;
  const most = stats.top[0]?.[1] ?? 1;

  const barLabel = ({ from, to }: { from: string; to: string }) => {
    const first = fromLocalDate(from);
    if (scope === "year")
      return new Intl.DateTimeFormat(locale, { month: "short" }).format(first);
    if (scope === "month")
      return `${first.getDate()}–${fromLocalDate(to).getDate()}`;
    return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(first);
  };

  return (
    <div className="flex animate-late flex-col gap-3">
      <div className="pt-0.5 pb-1.5 text-center">
        <h2
          style={{
            color: `color-mix(in srgb, var(--cat-${category}) 55%, var(--foreground))`,
          }}
          className="font-display text-4xl leading-11 font-semibold"
        >
          {tCategory(category)}
        </h2>
        <p className="text-sm leading-5 font-medium text-muted-foreground">
          {t(`about.${category}`)}
        </p>
        <p className="mt-3.5 mb-2 text-base leading-5.5 font-bold">{status}</p>
        <Badge>{tToday("card.priority", { rank })}</Badge>
      </div>

      <h3 className="mt-1.5 text-sm leading-5 font-semibold text-muted-foreground">
        {t(scope === "day" ? "entries" : "top")}
      </h3>
      {mine.length === 0 ? (
        <p className="px-2.5 pt-0.5 pb-1 text-center text-sm leading-5 font-medium text-muted-foreground">
          {t("none")}
        </p>
      ) : scope === "day" ? (
        <ul className="flex flex-col gap-2.5">
          {mine.map((entry) => (
            <EntriesRow
              key={entry.id}
              entry={entry}
              onEdit={() => onEdit(entry)}
              onMore={() => onMore(entry)}
            />
          ))}
        </ul>
      ) : (
        <ul className="flex flex-col gap-3.5 rounded-card bg-card px-4 py-3.5 shadow-lift">
          {stats.top.map(([name, spent]) => (
            <li key={name} className="flex flex-col gap-1.75">
              <span className="flex justify-between text-body leading-5 font-bold">
                <span>{name}</span>
                <span className="font-semibold">{formatMinutes(spent)}</span>
              </span>
              <span
                aria-hidden
                className="h-2.5 overflow-hidden rounded-full bg-track"
              >
                <span
                  style={{ width: `${Math.round((spent / most) * 100)}%` }}
                  className={cn(
                    "block h-2.5 rounded-full",
                    CATEGORY_COLORS[category].bg,
                  )}
                />
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-1.5 text-sm leading-5 font-semibold text-muted-foreground">
        {t(`chart.${scope}`)}
      </h3>
      <TodayPreviewChart
        // A new period starts on its own selected bar.
        key={period.from}
        category={category}
        title={tCategory(category)}
        bars={stats.bars.map((bar) => ({
          label: barLabel(bar),
          minutes: bar.minutes,
        }))}
        plan={stats.chartPlan}
        selected={stats.selected}
      />

      <div className="grid grid-cols-2 gap-2.5">
        <TodayPreviewTile
          label={t("mean")}
          value={formatMinutes(stats.mean)}
          delta={
            meanDiff === 0
              ? t("same")
              : t(meanDiff > 0 ? "more" : "less", {
                  time: formatMinutes(Math.abs(meanDiff)),
                })
          }
          dir={meanDiff > 0 ? "up" : meanDiff < 0 ? "down" : undefined}
        />
        <TodayPreviewTile
          label={t("week")}
          value={formatMinutes(stats.week)}
          delta={tToday("clock.of", { cap: formatMinutes(stats.weekPlan) })}
        />
      </div>

      <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
        <AccountRow
          href="/plan"
          Icon={SlidersHorizontal}
          label={t("plan")}
          value={t("planValue", {
            time: formatMinutes(plan),
            days: daysPerWeek,
          })}
        />
      </div>
    </div>
  );
};
