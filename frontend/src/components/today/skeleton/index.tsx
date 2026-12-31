import { Skeleton } from "@components/common/ui/skeleton";
import { useTranslations } from "next-intl";

export const TodaySkeleton = () => {
  const t = useTranslations("today");

  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="flex flex-col gap-3"
    >
      <div className="flex h-61.5 justify-center">
        <Skeleton className="mt-1.5 size-49 border-16 border-track bg-transparent" />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-43 flex-col items-center justify-center gap-3 rounded-card bg-card shadow-lift"
          >
            <Skeleton className="size-21 border-8 border-track bg-transparent" />
            <Skeleton className="h-3.5 w-18" />
          </div>
        ))}
      </div>
    </div>
  );
};
