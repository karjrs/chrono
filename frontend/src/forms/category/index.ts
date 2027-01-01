import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { schema } from "./schema";
import type { CategoryFormValues } from "./types";

export const useCategoryForm = (initialValues: CategoryFormValues) =>
  useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });
