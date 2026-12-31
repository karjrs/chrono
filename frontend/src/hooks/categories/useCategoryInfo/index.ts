import { CATEGORY_ICONS } from "@components/category/consts";
import { useCategories } from "@services/categories";
import type { Category } from "@services/entries/types";
import { Circle } from "lucide-react";
import { useTranslations } from "next-intl";

export const useCategoryInfo = () => {
  const t = useTranslations("common.categories");
  const categories = useCategories();
  const list = categories.data ?? [];
  const find = (id: Category) => list.find((category) => category.id === id);

  return {
    // In the order the big clock draws them.
    ids: list.map((category) => category.id),
    isPending: categories.isPending,
    name: (id: Category) => find(id)?.name ?? (t.has(id) ? t(id) : id),
    icon: (id: Category) => CATEGORY_ICONS[find(id)?.icon ?? ""] ?? Circle,
  };
};
