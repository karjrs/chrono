import type { NAV_ITEMS } from "@components/bottomNav/consts";

export type TabStop = {
  href: string;
  key: (typeof NAV_ITEMS)[number]["key"];
};
