import type { Category } from "@services/entries/types";
import type { LucideIcon } from "lucide-react";

export type ClockBigProps = {
  // Their order is the order of the arcs; `minutes` follows it.
  categories: Category[];
  minutes: number[];
  cap: number;
  total: number;
  sub: string;
  label: string;
  icon: LucideIcon;
  sun?: readonly [number, number];
  now?: number;
  full?: boolean;
  tone?: Category;
};
