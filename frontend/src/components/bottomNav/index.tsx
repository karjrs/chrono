"use client";

import { Button } from "@components/common/ui/button";
import { Link, usePathname } from "@i18n/navigation";
import { cn } from "@utils/helpers/cn";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { NAV_ITEMS } from "./consts";
import type { BottomNavProps } from "./types";

// design/MenuDolne.dc.html: floating bar, three screens and the add button.
export const BottomNav = ({ onAdd }: BottomNavProps) => {
  const t = useTranslations("common.nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("label")}
      className="fixed inset-x-4 bottom-[max(18px,env(safe-area-inset-bottom))] z-40 mx-auto grid h-[70px] max-w-[448px] grid-cols-[repeat(3,minmax(0,1fr))_54px] items-center gap-1 rounded-[35px] bg-bar px-2 shadow-card"
    >
      {NAV_ITEMS.map(({ href, key, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={key}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-[54px] flex-col items-center justify-center gap-[3px] rounded-[27px] text-xs leading-4 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-muted text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon aria-hidden size={20} />
            {t(key)}
          </Link>
        );
      })}
      <Button
        type="button"
        size="icon-lg"
        aria-label={t("add")}
        onClick={onAdd}
        className="col-start-4"
      >
        <Plus aria-hidden strokeWidth={2.4} />
      </Button>
    </nav>
  );
};
