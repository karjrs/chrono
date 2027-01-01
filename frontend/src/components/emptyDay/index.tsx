import { Button } from "@components/common/ui/button";
import { FIRST_DAY_KEY } from "@services/entries/consts";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EmptyDayProps } from "./types";

export const EmptyDay = ({ onAdd, onFill }: EmptyDayProps) => {
  const t = useTranslations("common.emptyDay");

  return (
    <div className="flex flex-col items-center gap-2.5 py-2.5 text-center">
      <p className="mb-2 max-w-67.5 text-body leading-5.5 font-medium text-muted-foreground">
        {t(localStorage.getItem(FIRST_DAY_KEY) ? "first" : "text")}
      </p>
      <Button type="button" onClick={onAdd}>
        {t("add")}
      </Button>
      {onFill && (
        <Button type="button" variant="ghost" onClick={onFill}>
          <Star aria-hidden />
          {t("fill")}
        </Button>
      )}
    </div>
  );
};
