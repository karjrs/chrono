"use client";

import { BottomNav } from "@components/bottomNav";
import { CATEGORY_COLORS } from "@components/category/consts";
import { CategorySheet } from "@components/categorySheet";
import type { CategorySheetState } from "@components/categorySheet/types";
import { Button } from "@components/common/ui/button";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useNow } from "@hooks/time/useNow";
import type { Category } from "@services/entries/types";
import { useSaved } from "@services/saved";
import type { Saved } from "@services/saved/types";
import { useUpdateSaved } from "@services/saved/update";
import { toLocalDate } from "@utils/helpers/localDate";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { RoutinesCategory } from "./category";
import { RoutinesRow } from "./row";

export const Routines = () => {
  const t = useTranslations("routines");
  const tErrors = useTranslations("errors");
  const tCategory = useTranslations("category");
  const categories = useCategoryInfo();
  const today = toLocalDate(useNow());
  const routines = useSaved();
  const updateSaved = useUpdateSaved();
  const addSaved = useAddSaved();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [changing, setChanging] = useState<Saved>();
  const [categorySheet, setCategorySheet] = useState<CategorySheetState>({
    open: false,
  });
  const list = routines.data ?? [];
  const onError = () => toast.error(tErrors("unexpected"));

  const setCategory = (routine: Saved, category: Category, name: string) => {
    setChanging(undefined);
    if (category === routine.category) return;
    updateSaved.mutate({ id: routine.id, category }, { onError });
    toast.success(t("category.now", { name: routine.name, category: name }));
  };

  const swap = (a: number, b: number) => {
    const [first, second] = [list[a], list[b]];
    updateSaved.mutate(
      { id: first.id, position: second.position },
      { onError },
    );
    updateSaved.mutate(
      { id: second.id, position: first.position },
      { onError },
    );
  };

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={t("heading")} />
        <p className="px-3 pb-1 text-center text-body leading-5.75 font-medium text-pretty text-muted-foreground">
          {t("sub")}
        </p>
        {routines.isError && (
          <p role="alert" className="text-center text-destructive">
            {tErrors("unexpected")}
          </p>
        )}
        {list.length > 0 && (
          <ol className="flex flex-col gap-2.5">
            {list.map((routine, i) => (
              <RoutinesRow
                key={routine.id}
                routine={routine}
                first={i === 0}
                last={i === list.length - 1}
                onUp={() => swap(i, i - 1)}
                onDown={() => swap(i, i + 1)}
                onEdit={() =>
                  setSheet({ open: true, category: routine.category, routine })
                }
                onCategory={() => setChanging(routine)}
                onAdd={() => {
                  addSaved([routine], today);
                  toast.success(t("added", { name: routine.name }));
                }}
              />
            ))}
          </ol>
        )}
        {routines.isSuccess && (
          <Button
            type="button"
            variant="secondary"
            className="mt-1.5"
            onClick={() =>
              setSheet({ open: true, category: sheet.category, routine: "new" })
            }
          >
            <Plus aria-hidden />
            {t("new")}
          </Button>
        )}
      </main>

      <BottomNav
        onAdd={() => setSheet({ open: true, category: sheet.category })}
      />
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
      <RoutinesCategory
        routine={categorySheet.open ? undefined : changing}
        onClose={() => setChanging(undefined)}
        onPick={(category) =>
          changing && setCategory(changing, category, categories.name(category))
        }
        onEdit={(category) => setCategorySheet({ open: true, category })}
        onNew={() =>
          categories.ids.length >= CATEGORY_COLORS.length
            ? toast.info(tCategory("full", { max: CATEGORY_COLORS.length }))
            : setCategorySheet({ open: true })
        }
      />
      <CategorySheet
        state={categorySheet}
        onClose={() => setCategorySheet({ open: false })}
        onAdded={(category, name) =>
          changing && setCategory(changing, category, name)
        }
      />
    </>
  );
};
