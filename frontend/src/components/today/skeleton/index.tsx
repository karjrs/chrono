import { Skeleton } from "@components/common/ui/skeleton";
import { useTranslations } from "next-intl";

// design/Szkielet.dc.html: the clock ring and four category cards.
export const TodaySkeleton = () => {
  const t = useTranslations("today");

  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="flex flex-col gap-3"
    >
      <div className="flex h-[246px] justify-center">
        <Skeleton className="mt-1.5 size-[196px] border-16 border-track bg-transparent" />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-[172px] flex-col items-center justify-center gap-3 rounded-card bg-card shadow-lift"
          >
            <Skeleton className="size-[84px] border-8 border-track bg-transparent" />
            <Skeleton className="h-3.5 w-[72px]" />
          </div>
        ))}
      </div>
    </div>
  );
};
