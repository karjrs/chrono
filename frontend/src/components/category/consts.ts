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
export const CATEGORY_COLORS: Record<Category, { bg: string; text: string }> = {
  sleep: { bg: "bg-cat-sleep", text: "text-cat-sleep" },
  work: { bg: "bg-cat-work", text: "text-cat-work" },
  growth: { bg: "bg-cat-growth", text: "text-cat-growth" },
  sport: { bg: "bg-cat-sport", text: "text-cat-sport" },
  recovery: { bg: "bg-cat-recovery", text: "text-cat-recovery" },
  chores: { bg: "bg-cat-chores", text: "text-cat-chores" },
};
