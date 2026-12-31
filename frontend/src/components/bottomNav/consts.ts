import { Gauge, NotebookText, SlidersHorizontal, Users } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", key: "today", Icon: Gauge },
  { href: "/entries", key: "entries", Icon: NotebookText },
  { href: "/plan", key: "plan", Icon: SlidersHorizontal },
  { href: "/people", key: "people", Icon: Users },
] as const;
