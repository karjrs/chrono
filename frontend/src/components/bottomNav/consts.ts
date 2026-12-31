import { Gauge, List, SlidersHorizontal } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", key: "today", Icon: Gauge },
  { href: "/entries", key: "entries", Icon: List },
  { href: "/plan", key: "plan", Icon: SlidersHorizontal },
] as const;
