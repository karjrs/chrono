import { useTranslations } from "next-intl";
import { HeaderLanguage } from "./language";
import { HeaderTheme } from "./theme";

// design/HeaderAplikacji.dc.html.
// shortcut: language and theme toggles stand in for the account button; move them to the Account screen (step 5.5).
export const Header = () => {
  const t = useTranslations("common");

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
      <div className="-mr-1 flex">
        <HeaderLanguage />
        <HeaderTheme />
      </div>
    </header>
  );
};
