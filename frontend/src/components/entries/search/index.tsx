import { Button } from "@components/common/ui/button";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesSearchProps } from "./types";

export const EntriesSearch = ({ value, onChange }: EntriesSearchProps) => {
  const t = useTranslations("entries.search");

  return (
    <label className="flex h-12.5 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-card pr-1 pl-4 text-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <Search aria-hidden className="size-5 shrink-0" />
      <input
        type="search"
        aria-label={t("label")}
        placeholder={t("placeholder")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 min-w-0 flex-1 appearance-none bg-transparent text-base font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("clear")}
          onClick={() => onChange("")}
        >
          <X aria-hidden />
        </Button>
      )}
    </label>
  );
};
