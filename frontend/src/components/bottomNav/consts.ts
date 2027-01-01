import { Gauge, List, Repeat, SlidersHorizontal } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", key: "today", Icon: Gauge },
  { href: "/plan", key: "plan", Icon: SlidersHorizontal },
  { href: "/entries", key: "entries", Icon: List },
  { href: "/routines", key: "routines", Icon: Repeat },
] as const;
