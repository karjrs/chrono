"use client";

import { Field, FieldError, FieldLabel } from "@components/common/forms/field";
import { Input } from "@components/common/inputs/input";
import { Button } from "@components/common/ui/button";
import { useEntryForm } from "@forms/entries";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useCreateEntry } from "@services/entries/create";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { TodayStartFormProps } from "./types";

const FIELDS = ["activity", "category"] as const;

export const TodayStartForm = ({ categories }: TodayStartFormProps) => {
  const t = useTranslations("today.startForm");
  const errorMessage = useErrorMessage();
  const createEntry = useCreateEntry();
  const { register, handleSubmit, setError, resetField, errors } =
    useEntryForm();
  const [formError, setFormError] = useState<string | null>(null);

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await createEntry.mutateAsync({
        ...values,
        startedAt: new Date().toISOString(),
        endedAt: null,
      });
      resetField("activity");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      const known = FIELDS.filter((field) => fieldErrors?.[field]?.[0]);
      for (const field of known) {
        setError(field, { message: fieldErrors?.[field]?.[0] });
      }
      if (known.length === 0) setFormError("unexpected");
    }
  });

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-3xl bg-card p-6"
    >
      <Field data-invalid={!!errors.activity}>
        <FieldLabel htmlFor="activity">{t("activityLabel")}</FieldLabel>
        <Input
          id="activity"
          placeholder={t("activityPlaceholder")}
          aria-invalid={!!errors.activity}
          className="h-12"
          {...register("activity")}
        />
        {errors.activity?.message && (
          <FieldError>{errorMessage(errors.activity.message)}</FieldError>
        )}
      </Field>
      <Field data-invalid={!!errors.category}>
        <FieldLabel htmlFor="category">{t("categoryLabel")}</FieldLabel>
        <Input
          id="category"
          placeholder={t("categoryPlaceholder")}
          list="categories"
          aria-invalid={!!errors.category}
          className="h-12"
          {...register("category")}
        />
        {errors.category?.message && (
          <FieldError>{errorMessage(errors.category.message)}</FieldError>
        )}
      </Field>
      <datalist id="categories">
        {categories.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <Button
        type="submit"
        disabled={createEntry.isPending}
        className="mt-2 h-14 rounded-2xl text-lg font-semibold"
      >
        {t("start")}
      </Button>
      {formError && <FieldError>{errorMessage(formError)}</FieldError>}
    </form>
  );
};
