"use client";

import { useCategories } from "@services/categories";
import { categoryVars } from "@utils/helpers/categoryVars";
import { SAFE_ID } from "./consts";

// Each category's colour under names built from its id (var(--cat-<id>)).
export const CategoryStyles = () => {
  const categories = useCategories().data ?? [];
  const rules = categories
    .filter(({ id, color }) => SAFE_ID.test(id) && SAFE_ID.test(color))
    .flatMap(({ id, color }) =>
      Object.entries(categoryVars(id, color)).map(
        ([name, value]) => `${name}:${value}`,
      ),
    )
    .join(";");

  return <style>{`:root{${rules}}`}</style>;
};
