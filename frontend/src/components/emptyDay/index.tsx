import { Button } from "@components/common/ui/button";
import { useTranslations } from "next-intl";
import type { EmptyDayProps } from "./types";

// design/PustyDzien.dc.html: no nagging, one sentence and one action.
export const EmptyDay = ({ onAdd }: EmptyDayProps) => {
  const t = useTranslations("common.emptyDay");

  return (
    <div className="flex flex-col items-center gap-[18px] py-2.5 text-center">
      <p className="max-w-[270px] text-[15px] leading-[22px] font-medium text-muted-foreground">
        {t("text")}
      </p>
      <Button type="button" onClick={onAdd}>
        {t("add")}
      </Button>
    </div>
  );
};
