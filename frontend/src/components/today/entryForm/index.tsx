"use client";

import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@components/common/forms/field";
import { Input } from "@components/common/inputs/input";
import { Button } from "@components/common/ui/button";
import { useEntryForm } from "@forms/entries";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { CATEGORIES } from "@services/entries/consts";
import { useCreateEntry } from "@services/entries/create";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { TodayEntryFormProps } from "./types";

const FIELDS = ["category", "name", "minutes"] as const;

// An empty number field means 0.
const asNumber = { setValueAs: (value: string) => Number(value || 0) };

export const TodayEntryForm = ({ date }: TodayEntryFormProps) => {
  const t = useTranslations("today.entryForm");
  const tCategory = useTranslations("common.categories");
  const errorMessage = useErrorMessage();
  const createEntry = useCreateEntry();
  const { register, handleSubmit, setError, reset, errors } = useEntryForm();
  const [formError, setFormError] = useState<string | null>(null);

  const submit = handleSubmit(async ({ hours, minutes, ...values }) => {
    setFormError(null);
    try {
      await createEntry.mutateAsync({
        ...values,
        date,
        minutes: hours * 60 + minutes,
      });
      reset();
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
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-card bg-card p-6 shadow-lift"
    >
      <Field data-invalid={!!errors.category}>
        <FieldLabel htmlFor="category">{t("categoryLabel")}</FieldLabel>
        {/* shortcut: native select, swap for the design's category picker (WyborKategorii) when components are ported. */}
        <select
          id="category"
          aria-invalid={!!errors.category}
          className="h-12 w-full rounded-field border border-input bg-transparent px-3.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          {...register("category")}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {tCategory(category)}
            </option>
          ))}
        </select>
        {errors.category?.message && (
          <FieldError>{errorMessage(errors.category.message)}</FieldError>
        )}
      </Field>
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="name">{t("nameLabel")}</FieldLabel>
        <Input
          id="name"
          placeholder={t("namePlaceholder")}
          aria-invalid={!!errors.name}
          className="h-12"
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
              className="h-12"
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
              className="h-12"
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
        <Input id="note" className="h-12" {...register("note")} />
      </Field>
      <Button
        type="submit"
        disabled={createEntry.isPending}
        className="mt-2 h-14 rounded-field text-lg font-semibold"
      >
        {t("add")}
      </Button>
      {formError && <FieldError>{errorMessage(formError)}</FieldError>}
    </form>
  );
};
