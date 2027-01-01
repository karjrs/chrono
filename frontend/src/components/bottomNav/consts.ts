import { Gauge, NotebookText, Repeat, SlidersHorizontal } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", key: "today", Icon: Gauge },
  { href: "/entries", key: "entries", Icon: NotebookText },
  { href: "/plan", key: "plan", Icon: SlidersHorizontal },
  { href: "/routines", key: "routines", Icon: Repeat },
] as const;
