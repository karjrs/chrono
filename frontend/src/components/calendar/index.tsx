"use client";

import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { useEntries } from "@services/entries";
import { usePlans } from "@services/plans";
import { useSettings } from "@services/settings";
import {
  dayTotals,
  monthGrid,
  totalsOf,
  yearPage,
} from "@utils/helpers/calendar";
import { calm } from "@utils/helpers/calm";
import { pickVars } from "@utils/helpers/categoryVars";
import { cn } from "@utils/helpers/cn";
import { aloud } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { getPeriod } from "@utils/helpers/period";
import { periodPlan, planOn } from "@utils/helpers/periodPlan";
import { wholeHours } from "@utils/helpers/wholeHours";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CalendarCell } from "./cell";
import type { CalendarCellProps } from "./cell/types";
import { DEPTH, DRAG_START, SIDE_MIN } from "./consts";
import { CalendarFooter } from "./footer";
import type { CalendarPick, CalendarProps, CalendarView } from "./types";

type Cell = Omit<CalendarCellProps, "tab">;

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
const monthOf = (year: number, index: number) =>
  toLocalDate(new Date(year, index, 1));
const addMonths = (month: string, count: number) => {
  const date = fromLocalDate(month);
  return monthOf(date.getFullYear(), date.getMonth() + count);
};

export const Calendar = ({
  level,
  selected,
  today,
  weekStart,
  onPick,
  onView,
  dayOnly,
  future,
  category,
}: CalendarProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("calendar");
  const locale = useLocale();
  const categories = useCategoryInfo();
  const settings = useSettings();
  const plans = usePlans();
  const thisYear = Number(today.slice(0, 4));
  const last =
    level === "day"
      ? selected
      : level === "week"
        ? shiftDay(selected, 6)
        : getPeriod(level, fromLocalDate(selected)).to;
  // A period with today in it opens on today.
  const anchor =
    level !== "day" && selected <= today && today <= last ? today : selected;

  const [view, setView] = useState<CalendarView>(
    level === "month" ? "months" : level === "year" ? "years" : "days",
  );
  const [month, setMonth] = useState(`${anchor.slice(0, 8)}01`);
  const [year, setYear] = useState(Number(anchor.slice(0, 4)));
  const [page, setPage] = useState(() =>
    yearPage(Number(anchor.slice(0, 4)), thisYear),
  );
  const [pick, setPick] = useState<CalendarPick>();
  const done = useRef(false);
  const choose = (next: CalendarPick, final: boolean) => {
    if (done.current) return;
    done.current = final;
    if (!final) setPick(next);
    onPick(next, final);
  };
  useEffect(() => onView?.(view), [view, onView]);

  const range =
    view === "days"
      ? (() => {
          const grid = monthGrid(month, weekStart);
          return { from: grid[0], to: shiftDay(grid[41], 1) };
        })()
      : view === "months"
        ? { from: `${year}-01-01`, to: `${year + 1}-01-01` }
        : { from: `${page}-01-01`, to: `${page + 12}-01-01` };
  const entries = useEntries(range, !future);
  const totals = dayTotals(entries.data ?? [], !!category);
  const many =
    settings.data?.calendarRings !== "single" && !category && !future;

  const ring = (prefix: string, from: string, days: number) => {
    if (future) return { minutes: 0, look: {} };
    const sum = totalsOf(totals, prefix);
    if (category) {
      const minutes = sum.get(category) ?? 0;
      const goal =
        periodPlan(plans.data ?? [], category, from, days) ||
        (planOn(plans.data ?? [], category, today)?.minutes ?? 0);
      return {
        minutes,
        look: minutes
          ? {
              part: goal ? Math.min(1, minutes / goal) : 1,
              tone: `var(--cat-${category})`,
            }
          : {},
      };
    }
    const minutes = [...sum.values()].reduce((all, value) => all + value, 0);
    const cap = days * 1440;
    const part = Math.min(1, minutes / cap);
    return {
      minutes,
      look: many
        ? {
            part,
            split: true,
            parts: categories.ids
              .filter((id) => sum.get(id))
              .map((id) => ({
                color: `var(--cat-${id})`,
                share: (sum.get(id) ?? 0) / Math.max(minutes, cap),
              })),
          }
        : { part },
    };
  };
  const said = (minutes: number, whole: boolean, off: boolean) =>
    future || off
      ? ""
      : `, ${category ? `${categories.name(category)} ` : ""}${
          minutes
            ? aloud(formatMinutes(whole ? wholeHours(minutes) : minutes))
            : t("empty")
        }`;
  const monthName = (date: Date) =>
    date.toLocaleDateString(locale, { month: "long", year: "numeric" });

  const over = (from: string) => !future && from > today;
  const seenYear = pick
    ? pick.scope === "year" || pick.scope === "month"
      ? Number(pick.from.slice(0, 4))
      : undefined
    : Number(anchor.slice(0, 4));
  const seenMonth = pick
    ? pick.scope === "month"
      ? pick.from
      : undefined
    : `${anchor.slice(0, 8)}01`;

  const header =
    view === "days"
      ? {
          title: capitalize(monthName(fromLocalDate(month))),
          end: over(addMonths(month, 1)),
          step: (by: number) => {
            const next = addMonths(month, by);
            setMonth(next);
            if (pick) choose({ scope: "month", from: next }, false);
          },
          up: () => {
            setYear(Number(month.slice(0, 4)));
            setView("months");
          },
          order: fromLocalDate(month).getTime(),
        }
      : view === "months"
        ? {
            title: String(year),
            end: over(`${year + 1}-01-01`),
            step: (by: number) => {
              setYear(year + by);
              if (pick)
                choose({ scope: "year", from: `${year + by}-01-01` }, false);
            },
            up: () => {
              setPage(yearPage(year, thisYear));
              setView("years");
            },
            order: year,
          }
        : {
            title: `${page}–${page + 11}`,
            end: over(`${page + 12}-01-01`),
            step: (by: number) => setPage(page + 12 * by),
            up: undefined,
            order: page,
          };

  const cells: Cell[] =
    view === "days"
      ? monthGrid(month, weekStart).map((day) => {
          const date = fromLocalDate(day);
          const off = over(day);
          const { minutes, look } = ring(day, day, 1);
          return {
            text: date.getDate(),
            label: `${capitalize(
              date.toLocaleDateString(locale, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }),
            )}${day === today ? `, ${t("today")}` : ""}${said(minutes, false, off)}`,
            at: day,
            ...(off ? { split: many } : look),
            on: level === "day" && !pick && day === selected,
            band: level === "week" && !pick && day >= selected && day <= last,
            today: day === today,
            off,
            out: day.slice(0, 7) !== month.slice(0, 7),
            onPick: () =>
              choose(
                { scope: level === "week" ? "week" : "day", from: day },
                true,
              ),
          };
        })
      : view === "months"
        ? Array.from({ length: 12 }, (_, i) => {
            const from = monthOf(year, i);
            const date = fromLocalDate(from);
            const off = over(from);
            const { minutes, look } = ring(
              from.slice(0, 7),
              from,
              new Date(year, i + 1, 0).getDate(),
            );
            return {
              text: capitalize(
                date.toLocaleDateString(locale, { month: "short" }),
              ).replace(".", ""),
              label: `${capitalize(monthName(date))}${said(minutes, true, off)}`,
              at: from,
              big: true,
              ...look,
              on: from === seenMonth,
              today: from.slice(0, 7) === today.slice(0, 7),
              off,
              onPick: () => {
                if (level === "month")
                  return choose({ scope: "month", from }, true);
                setMonth(from);
                setView("days");
                choose({ scope: "month", from }, false);
              },
            };
          })
        : Array.from({ length: 12 }, (_, i) => {
            const value = page + i;
            const from = `${value}-01-01`;
            const off = over(from);
            const { minutes, look } = ring(
              String(value),
              from,
              getPeriod("year", fromLocalDate(from)).days,
            );
            return {
              text: value,
              label: `${t("year", { year: value })}${said(minutes, true, off)}`,
              at: from,
              big: true,
              ...look,
              on: value === seenYear,
              today: value === thisYear,
              off,
              onPick: () => {
                if (level === "year")
                  return choose({ scope: "year", from }, true);
                setYear(value);
                setView("months");
                choose({ scope: "year", from }, false);
              },
            };
          });
  // One Tab stop in the grid: the selection, then today, then the first one open.
  const open = (cell: Cell) => !cell.off && !cell.out;
  const stop = [
    cells.findIndex((cell) => cell.on),
    cells.findIndex((cell) => cell.band && !cell.off),
    cells.findIndex((cell) => cell.today && open(cell)),
    cells.findIndex(open),
  ].find((i) => i >= 0);

  const hint =
    !pick || dayOnly || (view === "years" && pick.scope !== "year")
      ? view === "days"
        ? t(level === "week" && !pick ? "hint.week" : "hint.day")
        : t(view === "months" ? "hint.month" : "hint.year")
      : pick.scope === "month"
        ? t("closeMonth", { month: monthName(fromLocalDate(pick.from)) })
        : t("closeYear", { year: pick.from.slice(0, 4) });

  // Going up zooms out, going down zooms in, the arrows slide it a little.
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    body.current
      ?.querySelector<HTMLElement>('[data-focus="1"]')
      ?.focus({ preventScroll: true });
  }, []);
  const was = useRef({ view, order: header.order });
  const want = useRef<string>(undefined);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { view, order: header.order };
    if (want.current) {
      const at = want.current;
      want.current = undefined;
      (
        body.current?.querySelector<HTMLElement>(
          `[data-at="${at}"]:not(:disabled)`,
        ) ?? body.current?.querySelector<HTMLElement>('[data-focus="1"]')
      )?.focus({ preventScroll: true });
    }
    if (
      (before.view === view && before.order === header.order) ||
      calm() ||
      !body.current?.animate
    )
      return;
    const from =
      before.view !== view
        ? `scale(${DEPTH[view] > DEPTH[before.view] ? 1.08 : 0.9})`
        : `translateX(${header.order > before.order ? 28 : -28}px)`;
    body.current.animate([{ opacity: 0, transform: from }, { opacity: 1 }], {
      duration: 240,
      easing: "cubic-bezier(.22,.8,.3,1)",
    });
  }, [view, header.order]);

  const turn = (by: number) => {
    if (by > 0 && header.end) return false;
    header.step(by);
    return true;
  };

  // The arrow keys walk the grid and over its edge into the next page.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = (event.target as HTMLElement).closest<HTMLElement>("[data-at]")
      ?.dataset.at;
    const cols = view === "days" ? 7 : 4;
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -cols,
      ArrowDown: cols,
    }[event.key];
    const paged = { PageUp: -1, PageDown: 1 }[event.key];
    if (!at || !(step || paged)) return;
    event.preventDefault();
    if (paged) {
      want.current = "first";
      turn(paged);
      return;
    }
    const target =
      view === "days"
        ? shiftDay(at, step ?? 0)
        : view === "months"
          ? addMonths(at, step ?? 0)
          : `${Number(at.slice(0, 4)) + (step ?? 0)}-01-01`;
    const here = cells.find((cell) => cell.at === target && !cell.out);
    if (here) {
      if (!here.off)
        body.current
          ?.querySelector<HTMLElement>(`[data-at="${target}"]`)
          ?.focus();
      return;
    }
    want.current = target;
    if (!turn(step && step > 0 ? 1 : -1)) want.current = undefined;
  };

  // Sideways like the arrows: 50 px turns the page, less springs back.
  const drag = useRef<{ x: number; y: number; dx: number; on: boolean }>(
    undefined,
  );
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, y: event.clientY, dx: 0, on: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = body.current;
    if (!d || !el) return;
    const dx = event.clientX - d.x;
    const dy = Math.abs(event.clientY - d.y);
    if (!d.on) {
      if (Math.max(Math.abs(dx), dy) < DRAG_START) return;
      if (Math.abs(dx) <= dy) {
        drag.current = undefined;
        return;
      }
      d.on = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {}
    }
    d.dx = dx;
    el.style.transform = `translateX(${dx * 0.6}px)`;
    el.style.opacity = String(Math.max(0.3, 1 - Math.abs(dx) / 260));
  };
  const onPointerUp = () => {
    const d = drag.current;
    const el = body.current;
    drag.current = undefined;
    if (!d?.on || !el) return;
    const from = el.style.transform;
    el.style.transform = "";
    el.style.opacity = "";
    // The click that ends a drag picks nothing.
    const block = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener("click", block, true);
    window.setTimeout(
      () => window.removeEventListener("click", block, true),
      50,
    );
    if (Math.abs(d.dx) > SIDE_MIN && turn(d.dx < 0 ? 1 : -1)) return;
    if (!calm())
      el.animate?.([{ transform: from }, { transform: "none" }], {
        duration: 200,
        easing: "ease-out",
      });
  };

  const weekdays = t.raw("weekdays") as string[];
  const names =
    weekStart === 0 ? [weekdays[6], ...weekdays.slice(0, 6)] : weekdays;

  return (
    <div
      style={category ? pickVars(category) : undefined}
      className="text-foreground"
    >
      <div className="mb-3 grid grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t(`previous.${view}`)}
          onClick={() => turn(-1)}
        >
          <ChevronLeft aria-hidden size={18} strokeWidth={2.4} />
        </Button>
        <div
          aria-live="polite"
          className="text-center font-display text-xl leading-6 font-semibold"
        >
          {header.up ? (
            <button
              type="button"
              aria-label={t(`up.${view as "days" | "months"}`, {
                title: header.title,
              })}
              onClick={header.up}
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {header.title}
              <ChevronDown aria-hidden size={16} strokeWidth={3} />
            </button>
          ) : (
            <span className="leading-11">{header.title}</span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t(`next.${view}`)}
          disabled={header.end}
          onClick={() => turn(1)}
        >
          <ChevronRight aria-hidden size={18} strokeWidth={2.4} />
        </Button>
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the swipe and arrow keys of the grid; every cell is a button */}
      <div
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="touch-none select-none"
      >
        <div ref={body}>
          {view === "days" ? (
            <div className="grid grid-cols-7 justify-items-center">
              {names.map((name) => (
                <span
                  key={name}
                  aria-hidden
                  className="mb-2 text-xs leading-4 font-semibold text-muted-foreground"
                >
                  {name}
                </span>
              ))}
              {cells.map((cell, i) => {
                const col = i % 7;
                const start = cell.band && (!cells[i - 1]?.band || col === 0);
                const end = cell.band && (!cells[i + 1]?.band || col === 6);
                return (
                  <span
                    key={cell.at}
                    className="relative flex h-11 w-full justify-center"
                  >
                    {cell.band && (
                      <span
                        aria-hidden
                        style={{
                          background: many
                            ? "var(--muted)"
                            : "var(--pick, var(--sel))",
                        }}
                        className={cn(
                          "absolute inset-y-0.75 right-0 left-0",
                          start &&
                            "left-[calc(50%_-_--spacing(5.5))] rounded-l-full",
                          end &&
                            "right-[calc(50%_-_--spacing(5.5))] rounded-r-full",
                        )}
                      />
                    )}
                    <CalendarCell {...cell} tab={i === stop} />
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-4 justify-items-center gap-y-3 py-0.5">
              {cells.map((cell, i) => (
                <CalendarCell key={cell.at} {...cell} tab={i === stop} />
              ))}
            </div>
          )}
        </div>
      </div>
      <CalendarFooter
        hint={hint}
        now={t(`now.${level}`)}
        onNow={() =>
          choose(
            {
              scope: level,
              from: getPeriod(level, fromLocalDate(today), weekStart).from,
            },
            true,
          )
        }
      />
    </div>
  );
};
