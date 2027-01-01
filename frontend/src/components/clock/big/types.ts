import type { Category } from "@services/entries/types";
import type { LucideIcon } from "lucide-react";

export type ClockBigPart = {
  name: string;
  icon: LucideIcon;
  // What the centre shows while its arc is held.
  minutes: number;
};

export type ClockBigProps = {
  // Their order is the order of the arcs; `minutes` and `parts` follow it.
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
  // Given, an arc can be held to show its category.
  parts?: ClockBigPart[];
  onPick?: (category: Category) => void;
  onIcon?: () => void;
  iconLabel?: string;
  // A touch shortcut with no name: the same action has its own button.
  onPress?: () => void;
};
