import { Button } from "@components/common/ui/button";
import { Link } from "@i18n/navigation";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AccountBackProps } from "./types";

// Top bar of the account panels: back button and a centred heading.
export const AccountBack = ({ href, title }: AccountBackProps) => {
  const t = useTranslations("account");

  return (
    <div className="-mx-2 grid h-12 shrink-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center">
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
