import type { Category } from "@services/entries/types";
import {
  Activity,
  BookOpen,
  BriefcaseBusiness,
  House,
  Leaf,
  type LucideIcon,
  Moon,
} from "lucide-react";

// lucide matches of design/Ikona.dc.html; a category always shows its icon, never colour alone.
export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  sleep: Moon,
  work: BriefcaseBusiness,
  growth: BookOpen,
  sport: Activity,
  recovery: Leaf,
  chores: House,
};

// Whole class names, so Tailwind finds them.
export const CATEGORY_COLORS: Record<
  Category,
  { bg: string; text: string; stroke: string }
> = {
  sleep: {
    bg: "bg-cat-sleep",
    text: "text-cat-sleep",
    stroke: "stroke-cat-sleep",
  },
  work: { bg: "bg-cat-work", text: "text-cat-work", stroke: "stroke-cat-work" },
  growth: {
    bg: "bg-cat-growth",
    text: "text-cat-growth",
    stroke: "stroke-cat-growth",
  },
  sport: {
    bg: "bg-cat-sport",
    text: "text-cat-sport",
    stroke: "stroke-cat-sport",
  },
  recovery: {
    bg: "bg-cat-recovery",
    text: "text-cat-recovery",
    stroke: "stroke-cat-recovery",
  },
  chores: {
    bg: "bg-cat-chores",
    text: "text-cat-chores",
    stroke: "stroke-cat-chores",
  },
};
