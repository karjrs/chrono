"use client";

import { Button } from "@components/common/ui/button";
import { rememberTab, tabKeyOf } from "@hooks/app/useTabBack";
import { Link, usePathname } from "@i18n/navigation";
import { cn } from "@utils/helpers/cn";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { NAV_ITEMS } from "./consts";
import type { BottomNavProps } from "./types";

export const BottomNav = ({ onAdd, category }: BottomNavProps) => {
  const t = useTranslations("common.nav");
  const pathname = usePathname();
  const tabs = NAV_ITEMS.map(({ href, key, Icon }) => {
    const active = pathname === href;
    return (
      <Link
        key={key}
        href={
          // On the History itself the tab clears its filter.
          key === "entries" && category && !active
            ? { pathname: href, query: { cat: category } }
            : href
        }
        aria-current={active ? "page" : undefined}
        onClick={() => {
          const from = tabKeyOf(pathname);
          if (!active && from) {
            rememberTab({ href: pathname + window.location.search, key: from });
          }
        }}
        className={cn(
          "flex h-14.5 min-w-0 flex-col items-center justify-center gap-0.75 rounded-tab text-xs leading-4 font-bold @max-xs:text-2xs @max-xs:tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          active ? "bg-tab text-tab-ink" : "text-bar-ink",
        )}
      >
        <Icon aria-hidden size={20} />
        {t(key)}
      </Link>
    );
  });

  return (
    <nav
      aria-label={t("label")}
      className="@container fixed inset-x-4 bottom-[max(--spacing(4.5),env(safe-area-inset-bottom))] z-40 mx-auto grid h-17.5 max-w-112 grid-cols-[repeat(2,minmax(0,1fr))_--spacing(19)_repeat(2,minmax(0,1fr))] items-center rounded-bar bg-bar px-1.5 shadow-card"
    >
      {tabs.slice(0, 2)}
      <span className="flex justify-center">
        <Button
          type="button"
          size="icon"
          aria-label={t("add")}
          onClick={onAdd}
          style={
            category
              ? {
                  background: `var(--cat-${category})`,
                  color: `var(--ink-${category})`,
                }
              : undefined
          }
          className="-mt-8.5 size-15.5 duration-300 ring-6 ring-background [&_svg:not([class*='size-'])]:size-6.5"
        >
          <Plus aria-hidden strokeWidth={2.4} />
        </Button>
      </span>
      {tabs.slice(2)}
    </nav>
  );
};
