"use client";

import { CategoryPicker } from "@components/category/picker";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@components/common/forms/field";
import { Input } from "@components/common/inputs/input";
import { Suggestions } from "@components/common/inputs/suggestions";
import { Textarea } from "@components/common/inputs/textarea";
import { Alert } from "@components/common/ui/alert";
import { Button } from "@components/common/ui/button";
import { toMinutes, useEntryForm } from "@forms/entries";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useCreateEntry } from "@services/entries/create";
import type { Category } from "@services/entries/types";
import { useUpdateEntry } from "@services/entries/update";
import type { Saved } from "@services/saved/types";
import { onlineManager } from "@tanstack/react-query";
import { cn } from "@utils/helpers/cn";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { toLocalDate } from "@utils/helpers/localDate";
import { CalendarDays, SquarePen } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { EntrySheetFormQuick } from "./quick";
import type { EntrySheetFormProps } from "./types";

const FIELDS = ["category", "name", "minutes", "date"] as const;

export const EntrySheetForm = ({
  date,
  category: asked,
  hidden = [],
  saved = [],
  entry,
  onSaved,
  onDelete,
}: EntrySheetFormProps) => {
  const t = useTranslations("entrySheet.form");
  const { ids, name: categoryName } = useCategoryInfo();
  const errorMessage = useErrorMessage();
  const createEntry = useCreateEntry();
  const updateEntry = useUpdateEntry();
  const ideas = (of: Category): string[] =>
    t.has(`ideas.${of}`) ? t.raw(`ideas.${of}`) : [];
  const shown = ids.filter(
    (other) => !hidden.includes(other) || other === entry?.category,
  );
  const category = shown.includes(asked) ? asked : (shown[0] ?? asked);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    control,
    errors,
    dirtyFields,
  } = useEntryForm(
    entry
      ? {
          category: entry.category,
          name: entry.name,
          hours: String(Math.floor(entry.minutes / 60)),
          minutes: String(entry.minutes % 60),
          date: entry.date,
          note: entry.note,
        }
      : {
          category,
          name: ideas(category)[0] ?? "",
          hours: "",
          minutes: "",
          date,
          note: "",
        },
  );
  const picked = useWatch({ control, name: "category" });
  const day = useWatch({ control, name: "date" });
  const [formError, setFormError] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(Boolean(entry?.note));
  const noteOpenedByTap = useRef(false);

  useEffect(() => {
    if (noteOpen && noteOpenedByTap.current) setFocus("note");
  }, [noteOpen, setFocus]);

  const showErrors = (error: unknown) => {
    const fieldErrors = getFieldErrors(error);
    const known = FIELDS.filter((field) => fieldErrors?.[field]?.[0]);
    for (const field of known) {
      setError(field, { message: fieldErrors?.[field]?.[0] });
    }
    if (known.length === 0) setFormError("unexpected");
  };

  const submit = handleSubmit(async ({ hours, minutes, name, ...values }) => {
    setFormError(null);
    const input = {
      ...values,
      name: name || categoryName(values.category),
      minutes: toMinutes({ hours, minutes }),
    };
    // Offline the change is queued and already on screen: don't wait for the network.
    const offline = !onlineManager.isOnline();
    try {
      if (entry) {
        const changes = { id: entry.id, ...input };
        if (offline) {
          updateEntry.mutate(changes);
          onSaved({ ...entry, ...input }, "saved");
        } else {
          onSaved(await updateEntry.mutateAsync(changes), "saved");
        }
      } else {
        const created = { id: crypto.randomUUID(), ...input };
        if (offline) {
          createEntry.mutate(created);
          onSaved({ ...created, createdAt: "", updatedAt: "" }, "added");
        } else {
          onSaved(await createEntry.mutateAsync(created), "added");
        }
      }
    } catch (error) {
      showErrors(error);
    }
  });

  const addSaved = ({ category, name, minutes }: Saved) => {
    const created = {
      id: crypto.randomUUID(),
      date: day,
      category,
      name,
      minutes,
      note: "",
    };
    createEntry.mutate(created, {
      onError: () => toast.error(errorMessage("unexpected")),
    });
    onSaved({ ...created, createdAt: "", updatedAt: "" }, "added");
  };

  const durationError = errors.hours?.message ?? errors.minutes?.message;
  const busy = createEntry.isPending || updateEntry.isPending;

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      {!entry && saved.length > 0 && (
        <EntrySheetFormQuick items={saved} onPick={addSaved} />
      )}
      <FieldSet>
        <FieldLegend id="category-label">{t("categoryLabel")}</FieldLegend>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <CategoryPicker
              aria-labelledby="category-label"
              categories={shown}
              value={field.value}
              onValueChange={(next) => {
                field.onChange(next);
                // Swap the suggested name, but never one the user typed.
                if (!dirtyFields.name) setValue("name", ideas(next)[0] ?? "");
              }}
            />
          )}
        />
        {errors.category?.message && (
          <FieldError>{errorMessage(errors.category.message)}</FieldError>
        )}
      </FieldSet>

      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="name">{t("nameLabel")}</FieldLabel>
        <Input
          id="name"
          placeholder={categoryName(picked)}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name?.message && (
          <FieldError>{errorMessage(errors.name.message)}</FieldError>
        )}
        <Suggestions
          items={ideas(picked)}
          onPick={(idea) => setValue("name", idea, { shouldDirty: true })}
        />
      </Field>

      <FieldSet>
        <FieldLegend>{t("durationLabel")}</FieldLegend>
        <div className="grid grid-cols-2 gap-2">
          {(["hours", "minutes"] as const).map((part) => (
            // The unit sits inside the box, so a bare input in a styled label.
            <label
              key={part}
              className={cn(
                "flex h-15 items-center gap-2 rounded-field border border-line bg-card px-4 text-body font-semibold text-muted-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
                durationError && "border-2 border-destructive",
              )}
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                placeholder="0"
                aria-invalid={!!durationError}
                className="w-full min-w-0 bg-transparent font-display text-title font-semibold text-foreground outline-none placeholder:text-muted-foreground"
                {...register(part)}
              />
              {t(part)}
            </label>
          ))}
        </div>
        {durationError && (
          <FieldError>{errorMessage(durationError)}</FieldError>
        )}
      </FieldSet>

      <Field data-invalid={!!errors.date}>
        <FieldLabel htmlFor="date">{t("dateLabel")}</FieldLabel>
        <div className="relative">
          <Input
            id="date"
            type="date"
            max={toLocalDate()}
            aria-invalid={!!errors.date}
            className="pl-12"
            {...register("date")}
          />
          <CalendarDays
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-foreground"
          />
        </div>
        {errors.date?.message && (
          <FieldError>{errorMessage(errors.date.message)}</FieldError>
        )}
      </Field>

      {noteOpen ? (
        <Field>
          <FieldLabel htmlFor="note">{t("noteLabel")}</FieldLabel>
          <Textarea id="note" {...register("note")} />
        </Field>
      ) : (
        <button
          type="button"
          onClick={() => {
            noteOpenedByTap.current = true;
            setNoteOpen(true);
          }}
          className="-my-1.5 flex h-11 items-center gap-2 self-start text-sm font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <SquarePen aria-hidden size={18} />
          {t("addNote")}
        </button>
      )}

      <div className="grid auto-cols-fr grid-flow-col gap-2.5">
        {entry && (
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={() => onDelete(entry)}
          >
            {t("delete")}
          </Button>
        )}
        <Button type="submit" disabled={busy}>
          {t(entry ? "save" : "add")}
        </Button>
      </div>
      {formError && (
        <Alert kind="problem" role="alert">
          {t("saveFailed")}
        </Alert>
      )}
    </form>
  );
};
