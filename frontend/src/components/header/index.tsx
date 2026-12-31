import { Button } from "@components/common/ui/button";
import { Link } from "@i18n/navigation";
import { ChevronLeft, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import type { HeaderProps } from "./types";

export const Header = ({ title, back }: HeaderProps) => {
  const t = useTranslations("common");
  const tHeader = useTranslations("header");

  return (
    <header className="-mx-1 grid h-12 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
      {back ? (
        // The overview's big clock flies into this arrow and back (components/today).
        <ViewTransition name="clock-all" share="morph" default="none">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={back.label}
            onClick={back.onClick}
          >
            <ChevronLeft aria-hidden className="size-6" />
          </Button>
        </ViewTransition>
      ) : (
        <span />
      )}
      {title ? (
        <h1 className="text-center font-display text-2xl leading-7.5 font-semibold">
          {title}
        </h1>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <svg
            aria-hidden
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
          >
            <path
              d="M9.2 22.3A10 10 0 1 1 18.8 22.3"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-foreground"
            />
            <circle cx="14" cy="23.6" r="3" className="fill-primary" />
          </svg>
          <span className="font-display text-xl leading-6.5 font-semibold">
            {t("appName")}
          </span>
        </div>
      )}
      <Button asChild variant="ghost" size="icon">
        <Link href="/account" aria-label={tHeader("settings")}>
          <Settings aria-hidden className="size-6" />
        </Link>
      </Button>
    </header>
  );
};
