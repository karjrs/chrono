import { Gauge, List } from "lucide-react";

// One per screen; Plan joins when its screen exists.
export const NAV_ITEMS = [
  { href: "/", key: "today", Icon: Gauge },
  { href: "/entries", key: "entries", Icon: List },
] as const;
