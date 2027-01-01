import { Button } from "@components/common/ui/button";
import { useTabBack } from "@hooks/app/useTabBack";
import { Link } from "@i18n/navigation";
import { arcPath, stackArcs } from "@utils/helpers/arc";
import { RING } from "@utils/helpers/arc/consts";
import { ChevronLeft, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import { HEADER_MASK } from "./consts";
import type { HeaderProps } from "./types";

export const Header = ({ title, back, tone }: HeaderProps) => {
  const t = useTranslations("common");
  const tHeader = useTranslations("header");
  const tabBack = useTabBack();
  const backButton = (label: string, onClick: () => void, small = false) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={onClick}
    >
      <ChevronLeft aria-hidden className={small ? "size-4.5" : "size-6"} />
    </Button>
  );
  const ring = back?.ring;

  return (
    <header className="sticky top-[max(--spacing(2),env(safe-area-inset-top))] z-30 -mx-1 grid h-12 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
      {/* The content scrolls under the header and fades out at its edge. */}
      <div
        aria-hidden
        style={{ maskImage: HEADER_MASK }}
        className="pointer-events-none absolute -inset-x-4 -top-[max(--spacing(2),env(safe-area-inset-top))] -bottom-3 -z-10 bg-background"
      >
        {tone && (
          <div
            style={{
              backgroundColor: `var(--cat-${tone})`,
              opacity: `var(--wash-${tone})`,
            }}
            className="absolute inset-0"
          />
        )}
      </div>
      {back ? (
        // The overview's big clock flies into this arrow and back (components/today).
        <ViewTransition name="clock-all" share="morph" default="none">
          <div className="relative size-11">
            {ring && (
              <svg
                aria-hidden
                viewBox="0 0 44 44"
                fill="none"
                strokeLinecap="round"
                strokeWidth={5}
                className="pointer-events-none absolute inset-0 size-full overflow-visible"
              >
                <path d={arcPath(RING, 1)} className="stroke-card" />
                {stackArcs(RING, ring.minutes, ring.cap)
                  .map((d, i) => (
                    <path
                      key={ring.ids[i]}
                      d={d}
                      style={{ stroke: `var(--cat-${ring.ids[i]})` }}
                    />
                  ))
                  .reverse()}
              </svg>
            )}
            {backButton(back.label, back.onClick, !!ring)}
          </div>
        </ViewTransition>
      ) : tabBack ? (
        backButton(
          tHeader("back", { name: t(`nav.${tabBack.key}`).toLowerCase() }),
          tabBack.go,
        )
      ) : (
        <span />
      )}
      {title ? (
        <h1 className="text-center font-display text-xl leading-6.5 font-semibold">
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
