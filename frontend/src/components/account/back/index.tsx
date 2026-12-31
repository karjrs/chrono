import { Button } from "@components/common/ui/button";
import { Link } from "@i18n/navigation";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AccountBackProps } from "./types";

export const AccountBack = ({ href, title }: AccountBackProps) => {
  const t = useTranslations("account");

  return (
    <div className="-mx-2 grid h-12 shrink-0 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
      <Button asChild variant="ghost" size="icon">
        <Link href={href} aria-label={t("back")}>
          <ChevronLeft aria-hidden />
        </Link>
      </Button>
      <h1 className="text-center font-display text-2xl leading-8 font-semibold">
        {title}
      </h1>
    </div>
  );
};
