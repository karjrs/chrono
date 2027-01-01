import { Button } from "@components/common/ui/button";
import { HEADER_MASK } from "@components/header/consts";
import { Link } from "@i18n/navigation";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AccountBackProps } from "./types";

export const AccountBack = ({ href, title }: AccountBackProps) => {
  const t = useTranslations("account");

  return (
    <div className="sticky top-[max(--spacing(2),env(safe-area-inset-top))] z-30 -mx-2 grid h-12 shrink-0 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
      <div
        aria-hidden
        style={{ maskImage: HEADER_MASK }}
        className="pointer-events-none absolute -inset-x-3 -top-[max(--spacing(2),env(safe-area-inset-top))] -bottom-3 -z-10 bg-background"
      />
      <Button asChild variant="ghost" size="icon">
        <Link href={href} aria-label={t("back")}>
          <ChevronLeft aria-hidden />
        </Link>
      </Button>
      <h1 className="text-center font-display text-xl leading-7 font-semibold">
        {title}
      </h1>
    </div>
  );
};
