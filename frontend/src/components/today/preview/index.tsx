import { AccountRow } from "@components/account/row";
import { Badge } from "@components/common/ui/badge";
import { EntriesRow } from "@components/entries/row";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useBarLabel } from "@hooks/time/useBarLabel";
import { useDaysText } from "@hooks/time/useDaysText";
import { categoryStats } from "@utils/helpers/categoryStats";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate } from "@utils/helpers/localDate";
import { planOn } from "@utils/helpers/periodPlan";
import { Pencil, SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { TodayViewHeading } from "../viewHeading";
import { TodayPreviewChart } from "./chart";
import { TodayPreviewTile } from "./tile";
import type { TodayPreviewProps } from "./types";

export const TodayPreview = ({
  category,
  scope,
  period,
  today,
  settings,
  plans,
  entries,
  wide,
  minutes,
  goal,
  rank,
  onEdit,
  onMore,
  view,
  onNextView,
  dots,
  onEditCategory,
}: TodayPreviewProps) => {
  const t = useTranslations("today.preview");
  const tCategory = useTranslations("category");
  const tToday = useTranslations("today");
  const { name: categoryName } = useCategoryInfo();
  const locale = useLocale();
  const barLabel = useBarLabel(scope);
  const daysText = useDaysText();
  const template = planOn(plans, category, today);
  const stats = categoryStats({
    entries: wide,
    category,
    scope,
    period,
    today,
    weekStart: settings.weekStart,
    plans,
  });
  const live = today >= period.from && today <= period.to;
  const diff = goal - minutes;
  const status =
    goal === 0
      ? minutes
        ? t("status.extra")
        : t("status.noPlan", { scope })
      : diff > 0
        ? live
          ? t("status.left", { time: formatMinutes(diff) })
          : minutes
            ? t("status.percent", {
                percent: Math.min(
                  99,
                  Math.max(1, Math.round((minutes / goal) * 100)),
                ),
              })
            : t("status.empty")
        : diff === 0
          ? t("status.done")
          : t("status.doneExtra", { time: formatMinutes(-diff) });
  const mine = entries.filter((entry) => entry.category === category);
  const most = stats.top[0]?.[1] ?? 1;
  const viewTitle = [
    t(scope === "day" ? "entries" : "top"),
    t(`chart.${scope}`),
    t("summary"),
  ][view];

  return (
    <div className="flex animate-late flex-col gap-3">
      <div data-zone="category" className="pt-0.5 pb-1.5 text-center">
        <h2
          style={{
            color: `color-mix(in srgb, var(--cat-${category}) 55%, var(--foreground))`,
          }}
          className="font-display text-4xl leading-11 font-semibold"
        >
          <button
            type="button"
            aria-label={tCategory("editName", {
              name: categoryName(category),
            })}
            onClick={onEditCategory}
            className="rounded-field outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {categoryName(category)}
          </button>
        </h2>
        {dots.count > 1 && (
          <div
            aria-hidden
            className="mb-1 flex h-3.5 items-center justify-center gap-1.75"
          >
            {Array.from({ length: dots.count }, (_, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
                key={i}
                style={{
                  backgroundColor: `color-mix(in srgb, var(--cat-${category}) ${i === dots.active ? "55%, var(--foreground)" : "45%, var(--background)"})`,
                }}
                className="size-1.5 rounded-full"
              />
            ))}
          </div>
        )}
        {t.has(`about.${category}`) && (
          <p className="text-sm leading-5 font-medium text-muted-foreground">
            {t(`about.${category}`)}
          </p>
        )}
        <p className="mt-3.5 mb-2 text-base leading-5.5 font-bold">{status}</p>
        <Badge>{tToday("card.priority", { rank })}</Badge>
      </div>

      <div data-zone="view" className="flex flex-col gap-3">
        <TodayViewHeading
          heading={viewTitle}
          active={view}
          count={3}
          onNext={onNextView}
          category={category}
        />
        {view === 0 &&
          (mine.length === 0 ? (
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
                    <span className="font-semibold">
                      {formatMinutes(spent)}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="h-2.5 overflow-hidden rounded-full bg-track"
                  >
                    <span
                      style={{
                        width: `${Math.round((spent / most) * 100)}%`,
                        backgroundColor: `var(--cat-${category})`,
                      }}
                      className="block h-2.5 rounded-full"
                    />
                  </span>
                </li>
              ))}
            </ul>
          ))}
        {view === 1 && (
          <TodayPreviewChart
            // A new period starts on its own selected bar.
            key={period.from}
            category={category}
            title={categoryName(category)}
            bars={stats.bars.map((bar) => ({
              label: barLabel(bar),
              minutes: bar.minutes,
            }))}
            plan={stats.chartPlan}
            selected={stats.selected}
          />
        )}
        {view === 2 && (
          <div className="grid grid-cols-2 gap-2.5">
            <TodayPreviewTile
              label={t("mean", { days: stats.meanDays })}
              value={formatMinutes(stats.mean)}
              delta={
                stats.meanBefore === undefined
                  ? t("daily")
                  : stats.meanBefore === stats.mean
                    ? t("same")
                    : t("before", { time: formatMinutes(stats.meanBefore) })
              }
            />
            <TodayPreviewTile
              label={
                stats.thisWeek
                  ? t("week")
                  : t("weekFrom", {
                      date: new Intl.DateTimeFormat(locale, {
                        day: "numeric",
                        month: "short",
                      }).format(fromLocalDate(stats.weekFrom)),
                    })
              }
              value={formatMinutes(stats.week)}
              delta={tToday("clock.of", { cap: formatMinutes(stats.weekPlan) })}
            />
          </div>
        )}
      </div>

      <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
        <AccountRow
          href="/plan"
          Icon={SlidersHorizontal}
          label={t("plan")}
          value={
            template
              ? `${formatMinutes(template.minutes)}, ${daysText(template.days)}`
              : ""
          }
        />
        <AccountRow
          onClick={onEditCategory}
          Icon={Pencil}
          label={tCategory("edit")}
        />
      </div>
    </div>
  );
};
