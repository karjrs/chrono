import { Button } from "@components/common/ui/button";
import { Link } from "@i18n/navigation";
import { User } from "lucide-react";
import { useTranslations } from "next-intl";

// design/HeaderAplikacji.dc.html; the avatar is the guest one until accounts exist.
export const Header = () => {
  const t = useTranslations("common");
  const tHeader = useTranslations("header");

  return (
    <header className="flex h-11 items-center justify-between">
      <div className="flex items-center gap-[9px]">
        <svg aria-hidden width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path
            d="M9.2 22.3A10 10 0 1 1 18.8 22.3"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-foreground"
          />
          <circle cx="14" cy="23.6" r="3" className="fill-primary" />
        </svg>
        <span className="font-display text-[22px] leading-7 font-semibold">
          {t("appName")}
        </span>
      </div>
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="-mr-1 rounded-full"
      >
        <Link href="/account" aria-label={tHeader("account")}>
          <span className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground">
            <User aria-hidden size={18} />
          </span>
        </Link>
      </Button>
    </header>
  );
};
