import { NAV_ITEMS } from "@components/bottomNav/consts";
import { usePathname, useRouter } from "@i18n/navigation";
import { useEffect, useState } from "react";
import { BACK_KEY, TRAIL_KEY, TRAIL_MAX } from "./consts";
import type { TabStop } from "./types";

// Each route loads its own copy of a module, so the trail lives in the tab's
// session storage, not in a variable.
const read = (): TabStop[] => {
  try {
    return JSON.parse(sessionStorage.getItem(TRAIL_KEY) ?? "[]");
  } catch {
    return [];
  }
};
const write = (trail: TabStop[]) => {
  try {
    sessionStorage.setItem(TRAIL_KEY, JSON.stringify(trail.slice(-TRAIL_MAX)));
  } catch {}
};

export const rememberTab = (stop: TabStop) => write([...read(), stop]);

export const useTabBack = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [last, setLast] = useState<TabStop>();
  useEffect(() => {
    setLast(
      read().at(-1) ??
        (pathname === "/" ? undefined : { href: "/", key: "today" }),
    );
  }, [pathname]);
  if (!last) return undefined;
  return {
    key: last.key,
    go: () => {
      write(read().slice(0, -1));
      try {
        sessionStorage.setItem(BACK_KEY, last.href);
      } catch {}
      router.push(last.href);
    },
  };
};

export const tabKeyOf = (pathname: string) =>
  NAV_ITEMS.find((item) => item.href === pathname)?.key;
