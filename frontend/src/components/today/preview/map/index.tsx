import { useLocale, useTranslations } from "next-intl";
import { LEVEL_MIX } from "./consts";
import type { TodayPreviewMapProps } from "./types";

const at = (r: number, a: number) =>
  `${(159 + r * Math.sin(a)).toFixed(1)} ${(159 - r * Math.cos(a)).toFixed(1)}`;

// Rows are months and columns days of the month, so a date is easy to find.
const monthPaths = (year: number, levels: number[]) => {
  const paths = ["", "", "", "", ""];
  let i = 0;
  for (let month = 0; month < 12; month++) {
    const days = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= days; day++) {
      const x = 30 + (day - 1) * 9.32;
      const y = month * 17.1;
      const level = levels[i++] ?? -1;
      paths[level < 0 ? 4 : level] +=
        `M${(x + 2.4).toFixed(1)} ${y.toFixed(1)}h2.8a2.4 2.4 0 0 1 2.4 2.4v9.2a2.4 2.4 0 0 1-2.4 2.4h-2.8a2.4 2.4 0 0 1-2.4-2.4v-9.2a2.4 2.4 0 0 1 2.4-2.4z`;
    }
  }
  return paths;
};

// Clockwise from January at the top; a radius is a week, the seven rings its
// days, the first weekday outside.
const dialPaths = (year: number, levels: number[], weekStart: number) => {
  const paths = ["", "", "", "", ""];
  const lead = (new Date(year, 0, 1).getDay() - weekStart + 7) % 7;
  const weeks = Math.ceil((levels.length + lead) / 7);
  levels.forEach((level, i) => {
    const week = Math.floor((i + lead) / 7);
    const r = 133 - ((i + lead) % 7) * 9.6;
    const q = r - 8.2;
    const a = (week / weeks) * 2 * Math.PI;
    const b = ((week + 1) / weeks) * 2 * Math.PI;
    paths[level < 0 ? 4 : level] +=
      `M${at(r, a + 0.8 / r)}A${r} ${r} 0 0 1 ${at(r, b - 0.8 / r)}L${at(q, b - 0.8 / q)}A${q.toFixed(1)} ${q.toFixed(1)} 0 0 0 ${at(q, a + 0.8 / q)}Z`;
  });
  const middle = (month: number) =>
    ((Math.round((Date.UTC(year, month, 15) - Date.UTC(year, 0, 1)) / 864e5) +
      lead) /
      7 /
      weeks) *
    2 *
    Math.PI;
  return { paths, middle };
};

export const TodayPreviewMap = ({
  shape,
  category,
  name,
  year,
  levels,
  weekStart,
}: TodayPreviewMapProps) => {
  const t = useTranslations("today.preview.map");
  const locale = useLocale();
  const count = levels.filter((level) => level > 0).length;
  const fill = (level: number) =>
    level > 0
      ? `color-mix(in srgb, var(--cat-${category}) ${LEVEL_MIX[level]}%, var(--card))`
      : "var(--muted)";
  const monthName = (month: number) =>
    new Intl.DateTimeFormat(locale, { month: "short" }).format(
      new Date(year, month, 1),
    );
  const dial = shape === "dial" ? dialPaths(year, levels, weekStart) : null;
  const paths = dial ? dial.paths : monthPaths(year, levels);

  return (
    <div className="flex flex-col gap-3 rounded-card bg-card p-4 text-foreground shadow-lift">
      <svg
        role="img"
        aria-label={t("label", { name, year, days: t("days", { count }) })}
        viewBox={dial ? "0 0 318 318" : "0 0 318 204"}
        className="block w-full"
      >
        {paths.map((d, level) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: one path a level, in a fixed order
            key={level}
            d={d || "M-9 -9"}
            style={{ fill: fill(level === 4 ? 0 : level) }}
            opacity={level === 4 ? 0.45 : 1}
          />
        ))}
        {Array.from({ length: 12 }, (_, month) => {
          const a = dial?.middle(month) ?? 0;
          return (
            <text
              key={monthName(month)}
              x={dial ? (159 + 147 * Math.sin(a)).toFixed(1) : 0}
              y={(dial
                ? 159 - 147 * Math.cos(a) + 4
                : month * 17.1 + 11.2
              ).toFixed(1)}
              textAnchor={dial ? "middle" : undefined}
              fontSize={12}
              className="fill-muted-foreground font-semibold"
            >
              {monthName(month)}
            </text>
          );
        })}
        {dial && (
          <>
            <text
              x={159}
              y={161}
              textAnchor="middle"
              fontSize={30}
              className="fill-foreground font-display font-semibold"
            >
              {count}
            </text>
            <text
              x={159}
              y={181}
              textAnchor="middle"
              fontSize={12}
              className="fill-muted-foreground font-semibold"
            >
              {t("word", { count })}
            </text>
          </>
        )}
      </svg>
      <div className="flex justify-between gap-3 text-xs leading-4 font-semibold text-muted-foreground">
        <span>{!dial && t("days", { count })}</span>
        <span aria-hidden className="flex items-center gap-1.25">
          {t("less")}
          {[0, 1, 2, 3].map((level) => (
            <span
              key={level}
              style={{ background: fill(level) }}
              className="size-2.5 rounded-sm"
            />
          ))}
          {t("more")}
        </span>
      </div>
    </div>
  );
};
