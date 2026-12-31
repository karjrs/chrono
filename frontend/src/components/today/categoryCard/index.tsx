import { ClockSmall } from "@components/clock/small";
import { Badge } from "@components/common/ui/badge";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import type { TodayCategoryCardProps } from "./types";

export const TodayCategoryCard = ({
  category,
  minutes,
  goal,
  rank,
  onPress,
}: TodayCategoryCardProps) => {
  const t = useTranslations("today");
  const { name: categoryName } = useCategoryInfo();
  const name = categoryName(category);

  return (
    <button
      type="button"
      aria-label={t("card.label", {
        name,
        minutes: formatMinutes(minutes),
        goal: formatMinutes(goal),
        rank,
      })}
      onClick={onPress}
      className="flex h-43 w-full flex-col items-center justify-center gap-1 rounded-card bg-card text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ViewTransition name={`clock-${category}`} share="morph" default="none">
        <ClockSmall
          category={category}
          minutes={minutes}
          goal={goal}
          sub={t("clock.of", { cap: formatMinutes(goal) })}
        />
      </ViewTransition>
      <span className="text-sm leading-4.75 font-bold">{name}</span>
      <Badge>{t("card.priority", { rank })}</Badge>
    </button>
  );
};
