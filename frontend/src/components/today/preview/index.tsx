import { AccountRow } from "@components/account/row";
import { CategoryMark } from "@components/category/mark";
import { Badge } from "@components/common/ui/badge";
import { EntriesRow } from "@components/entries/row";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useBarLabel } from "@hooks/time/useBarLabel";
import { useDaysText } from "@hooks/time/useDaysText";
import { dayTotals, yearLevels } from "@utils/helpers/calendar";
import { categoryStats } from "@utils/helpers/categoryStats";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate } from "@utils/helpers/localDate";
import { planOn } from "@utils/helpers/periodPlan";
import { Pencil, SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { TodayViewHeading } from "../viewHeading";
import { TodayPreviewChart } from "./chart";
import { PREVIEW_VIEWS, YEAR_VIEWS } from "./consts";
import { TodayPreviewMap } from "./map";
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
  const views: readonly string[] =
    scope === "year" ? YEAR_VIEWS : PREVIEW_VIEWS;
  const viewTitle = {
    list: t(scope === "day" ? "entries" : "top"),
    months: t("map.months"),
    dial: t("map.dial"),
    chart: t(`chart.${scope}`),
    summary: t("summary"),
  }[view];
  const mapped = scope === "year" && (view === "months" || view === "dial");
  const year = fromLocalDate(period.from).getFullYear();
  // Once per category and year, again only when the entries or plans change.
  const levels = useMemo(
    () =>
      mapped &&
      yearLevels(dayTotals(entries, true), plans, category, year, today),
    [mapped, entries, plans, category, year, today],
  );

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
        <div
          aria-hidden
          className="mb-1 flex h-6.5 items-center justify-center gap-1.75"
        >
          {Array.from({ length: dots.count }, (_, i) =>
            i === dots.active ? (
              <CategoryMark
                // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
                key={i}
                category={category}
                size={26}
                solid
              />
            ) : (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: the dots never move
                key={i}
                style={{
                  backgroundColor: `color-mix(in srgb, var(--cat-${category}) 45%, var(--background))`,
                }}
                className="size-1.5 rounded-full"
              />
            ),
          )}
        </div>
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
          active={views.indexOf(view)}
          count={views.length}
          onNext={onNextView}
          category={category}
        />
        {view === "list" &&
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
        {levels && (
          <TodayPreviewMap
            shape={view === "dial" ? "dial" : "months"}
            category={category}
            name={categoryName(category)}
            year={year}
            levels={levels}
            weekStart={settings.weekStart}
          />
        )}
        {view === "chart" && (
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
        {view === "summary" && (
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
          href={`/plan?cat=${category}`}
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
