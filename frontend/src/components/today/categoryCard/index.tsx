import { ClockSmall } from "@components/clock/small";
import { Badge } from "@components/common/ui/badge";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import type { TodayCategoryCardProps } from "./types";

// design/KartaKategorii.dc.html: tapping it adds an activity in this category.
export const TodayCategoryCard = ({
  category,
  minutes,
  goal,
  rank,
  onPress,
}: TodayCategoryCardProps) => {
  const t = useTranslations("today");
  const tCategory = useTranslations("common.categories");
  const name = tCategory(category);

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
      className="flex h-[172px] w-full flex-col items-center justify-center gap-1 rounded-card bg-card text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ClockSmall
        category={category}
        minutes={minutes}
        goal={goal}
        sub={t("clock.of", { cap: formatMinutes(goal) })}
      />
      <span className="text-sm leading-[19px] font-bold">{name}</span>
      <Badge>{t("card.priority", { rank })}</Badge>
    </button>
  );
};
