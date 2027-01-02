import { Button } from "@components/common/ui/button";
import { SkyScene } from "@components/sky";
import { useTabBack } from "@hooks/app/useTabBack";
import { Link } from "@i18n/navigation";
import { arcPath, stackArcs } from "@utils/helpers/arc";
import { RING } from "@utils/helpers/arc/consts";
import { ChevronLeft, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import { HEADER_MASK } from "./consts";
import type { HeaderProps } from "./types";

export const Header = ({ title, back, sky }: HeaderProps) => {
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
        className="pointer-events-none absolute -inset-x-4 -top-[max(--spacing(2),env(safe-area-inset-top))] -bottom-3 -z-10 overflow-hidden bg-background"
      >
        {sky && <SkyScene part="sky" className="absolute inset-x-0 top-0" />}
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
            viewBox="0 0 100 100"
            fill="none"
          >
            <g strokeWidth="12" strokeLinecap="round">
              <path
                d="M82.34 32.49A34 34 0 0 1 75.27 65.75"
                style={{ stroke: "var(--c-sage)" }}
              />
              <path
                d="M50 9A34 34 0 0 1 82.34 32.49"
                style={{ stroke: "var(--c-coral)" }}
              />
              <path
                d="M19.44 28.1A34 34 0 0 1 50 9"
                style={{ stroke: "var(--c-amber)" }}
              />
              <path
                d="M24.73 65.75A34 34 0 0 1 19.44 28.1"
                style={{ stroke: "var(--c-plum)" }}
              />
            </g>
            <g style={{ fill: "var(--logo-sun)" }}>
              <circle cx="50" cy="79" r="16" opacity="0.3" />
              <circle cx="50" cy="79" r="10" />
            </g>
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
