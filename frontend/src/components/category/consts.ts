import {
  Activity,
  BookOpen,
  BriefcaseBusiness,
  House,
  Leaf,
  type LucideIcon,
  Moon,
} from "lucide-react";

// Keyed by the icon name a category stores.
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  moon: Moon,
  briefcase: BriefcaseBusiness,
  book: BookOpen,
  activity: Activity,
  leaf: Leaf,
  house: House,
};
