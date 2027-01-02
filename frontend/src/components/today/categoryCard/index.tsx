import { ClockSmall } from "@components/clock/small";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { aloud } from "@utils/helpers/formatMinutes";
import { planNote } from "@utils/helpers/planNote";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import type { TodayCategoryCardProps } from "./types";

export const TodayCategoryCard = ({
  category,
  minutes,
  goal,
  planned,
  rank,
  onPress,
}: TodayCategoryCardProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("today");
  const { name: categoryName } = useCategoryInfo();
  const name = categoryName(category);
  const note = planNote(minutes, planned);
  const sub =
    note === "of"
      ? t("clock.of", { cap: formatMinutes(goal) })
      : t(`clock.${note}`);

  return (
    <button
      type="button"
      aria-label={aloud(
        t("card.label", {
          name,
          minutes: formatMinutes(minutes),
          sub,
          rank,
        }),
      )}
      onClick={onPress}
      className="flex h-37 w-full flex-col items-center justify-center gap-1 rounded-card bg-card text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ViewTransition name={`clock-${category}`} share="morph" default="none">
        <ClockSmall
          category={category}
          minutes={minutes}
          goal={goal}
          sub={sub}
        />
      </ViewTransition>
      <span className="text-sm leading-4.75 font-bold">{name}</span>
    </button>
  );
};
