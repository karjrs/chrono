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
import { Textarea } from "@components/common/inputs/textarea";
import { Button } from "@components/common/ui/button";
import { useEntryForm } from "@forms/entries";
import { defaultValues } from "@forms/entries/consts";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useCreateEntry } from "@services/entries/create";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller } from "react-hook-form";
import type { TodayEntryFormProps } from "./types";

const FIELDS = ["category", "name", "minutes"] as const;

// An empty number field means 0.
const asNumber = { setValueAs: (value: string) => Number(value || 0) };

export const TodayEntryForm = ({
  date,
  category,
  onSaved,
}: TodayEntryFormProps) => {
  const t = useTranslations("today.entryForm");
  const errorMessage = useErrorMessage();
  const createEntry = useCreateEntry();
  const { register, handleSubmit, setError, control, errors } = useEntryForm({
    ...defaultValues,
    category,
  });
  const [formError, setFormError] = useState<string | null>(null);

  const submit = handleSubmit(async ({ hours, minutes, ...values }) => {
    setFormError(null);
    try {
      const entry = await createEntry.mutateAsync({
        ...values,
        date,
        minutes: hours * 60 + minutes,
      });
      onSaved(entry);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      const known = FIELDS.filter((field) => fieldErrors?.[field]?.[0]);
      for (const field of known) {
        setError(field, { message: fieldErrors?.[field]?.[0] });
      }
      if (known.length === 0) setFormError("unexpected");
    }
  });

  const durationError = errors.hours?.message ?? errors.minutes?.message;

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <FieldSet>
        <FieldLegend id="category-label">{t("categoryLabel")}</FieldLegend>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <CategoryPicker
              aria-labelledby="category-label"
              value={field.value}
              onValueChange={field.onChange}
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
          placeholder={t("namePlaceholder")}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name?.message && (
          <FieldError>{errorMessage(errors.name.message)}</FieldError>
        )}
      </Field>
      <FieldSet>
        <FieldLegend>{t("durationLabel")}</FieldLegend>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!durationError}>
            <FieldLabel htmlFor="hours">{t("hours")}</FieldLabel>
            <Input
              id="hours"
              type="number"
              inputMode="numeric"
              min={0}
              max={24}
              aria-invalid={!!durationError}
              {...register("hours", asNumber)}
            />
          </Field>
          <Field data-invalid={!!durationError}>
            <FieldLabel htmlFor="minutes">{t("minutes")}</FieldLabel>
            <Input
              id="minutes"
              type="number"
              inputMode="numeric"
              min={0}
              max={59}
              aria-invalid={!!durationError}
              {...register("minutes", asNumber)}
            />
          </Field>
        </div>
        {durationError && (
          <FieldError>{errorMessage(durationError)}</FieldError>
        )}
      </FieldSet>
      <Field>
        <FieldLabel htmlFor="note">{t("noteLabel")}</FieldLabel>
        <Textarea id="note" {...register("note")} />
      </Field>
      <Button type="submit" disabled={createEntry.isPending} className="mt-2">
        {t("add")}
      </Button>
      {formError && <FieldError>{errorMessage(formError)}</FieldError>}
    </form>
  );
};
