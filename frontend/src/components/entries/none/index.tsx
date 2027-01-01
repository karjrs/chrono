import { Button } from "@components/common/ui/button";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesNoneProps } from "./types";

export const EntriesNone = ({ heading, text, onClear }: EntriesNoneProps) => {
  const t = useTranslations("entries.none");

  return (
    <div className="flex flex-col items-center gap-1.5 py-2.5 text-center text-foreground">
      <Search aria-hidden className="size-7 text-muted-foreground" />
      <p className="mt-1.5 text-base leading-5.5 font-bold">{heading}</p>
      <p className="text-sm leading-5 font-medium text-muted-foreground">
        {text}
      </p>
      <Button
        type="button"
        variant="ghost"
        onClick={onClear}
        className="min-h-11 underline underline-offset-3"
      >
        {t("showAll")}
      </Button>
    </div>
  );
};
