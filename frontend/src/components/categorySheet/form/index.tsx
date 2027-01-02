"use client";

import { CATEGORY_COLORS, CATEGORY_ICONS } from "@components/category/consts";
import { ClockSmall } from "@components/clock/small";
import { Field, FieldError, FieldLabel } from "@components/common/forms/field";
import { Input } from "@components/common/inputs/input";
import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Stepper } from "@components/common/inputs/stepper";
import { Button } from "@components/common/ui/button";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "@components/plan/consts";
import { PlanDays } from "@components/plan/days";
import { useCategoryForm } from "@forms/category";
import type { CategoryFormValues } from "@forms/category/types";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useTimeText } from "@hooks/time/useTimeText";
import { useCategories } from "@services/categories";
import { useCreateCategory } from "@services/categories/create";
import { useUpdateCategory } from "@services/categories/update";
import { usePlans } from "@services/plans";
import { useSetPlan } from "@services/plans/set";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { ApiError } from "@utils/helpers/api";
import { categoryVars, pickVars } from "@utils/helpers/categoryVars";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { toLocalDate } from "@utils/helpers/localDate";
import { planOn } from "@utils/helpers/periodPlan";
import { round15 } from "@utils/helpers/round15";
import { useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import { Controller, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CategorySheetFormColors } from "./colors";
import { CategorySheetFormIcons } from "./icons";
import type { CategorySheetFormProps } from "./types";

const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];

export const CategorySheetForm = ({
  category,
  onDone,
  onDelete,
}: CategorySheetFormProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("category");
  const errorMessage = useErrorMessage();
  const info = useCategoryInfo();
  const list = useCategories().data ?? [];
  const settings = useSettings().data;
  const plans = usePlans().data ?? [];
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const setPlan = useSetPlan();
  const updateSettings = useUpdateSettings();
  const today = toLocalDate();
  const [formError, setFormError] = useState<string | null>(null);

  const edited = list.find((other) => other.id === category);
  const others = list.filter((other) => other.id !== category);
  const takenBy = (key: "color" | "icon") =>
    Object.fromEntries(
      others.map((other) => [other[key], info.name(other.id)]),
    );
  const free = (key: "color" | "icon", all: string[]) =>
    all.find((value) => !others.some((other) => other[key] === value)) ??
    all[0];
  const plan = category ? planOn(plans, category, today) : undefined;
  const initial: CategoryFormValues = {
    name: category ? info.name(category) : "",
    icon: edited?.icon ?? free("icon", Object.keys(CATEGORY_ICONS)),
    color: edited?.color ?? free("color", CATEGORY_COLORS),
    entryType: (category && settings?.entryType[category]) || "duration",
    minutes: plan?.minutes ?? 60,
    days: plan?.days ?? EVERY_DAY,
  };

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useCategoryForm(initial);
  const [name, icon, color, minutes] = useWatch({
    control,
    name: ["name", "icon", "color", "minutes"],
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    const days = [...values.days].sort((a, b) => a - b);
    if (
      others.some(
        (other) =>
          info.name(other.id).toLowerCase() === values.name.toLowerCase(),
      )
    ) {
      setError("name", { message: "nameTaken" });
      return;
    }
    try {
      if (!category) {
        const id = crypto.randomUUID();
        await createCategory.mutateAsync({
          id,
          name: values.name,
          icon: values.icon,
          color: values.color,
          minutes: values.minutes,
          days,
          from: today,
          entryType: values.entryType,
        });
        onDone(id, values.name, true);
        return;
      }
      const look = {
        ...(values.name !== initial.name && { name: values.name }),
        ...(values.icon !== initial.icon && { icon: values.icon }),
        ...(values.color !== initial.color && { color: values.color }),
      };
      if (Object.keys(look).length) {
        await updateCategory.mutateAsync({ id: category, ...look });
      }
      const onError = () => toast.error(errorMessage("unexpected"));
      if (
        values.minutes !== initial.minutes ||
        days.join() !== [...initial.days].sort((a, b) => a - b).join()
      ) {
        setPlan.mutate(
          { category, from: today, minutes: values.minutes, days },
          { onError },
        );
      }
      if (settings && values.entryType !== initial.entryType) {
        updateSettings.mutate(
          {
            entryType: { ...settings.entryType, [category]: values.entryType },
          },
          { onError },
        );
      }
      onDone(category, values.name, false);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      const fields = (["name", "color", "icon"] as const).filter(
        (field) => fieldErrors?.[field]?.[0],
      );
      for (const field of fields) {
        setError(field, { message: fieldErrors?.[field]?.[0] });
      }
      if (!fields.length) {
        setFormError(
          (error instanceof ApiError && error.body.error) || "unexpected",
        );
      }
    }
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      style={
        {
          ...categoryVars("preview", color),
          ...pickVars("preview"),
        } as CSSProperties
      }
      className="flex flex-col gap-4.5"
    >
      <div
        aria-hidden
        className="flex h-37 w-42.5 flex-col items-center justify-center gap-1 self-center rounded-card bg-card shadow-lift"
      >
        <ClockSmall
          category="preview"
          icon={icon}
          minutes={round15(minutes * 0.7)}
          goal={minutes}
          sub={t("previewSub", { plan: formatMinutes(minutes) })}
        />
        <span className="max-w-full truncate px-2 text-sm leading-4.75 font-bold">
          {name.trim() || t("previewName")}
        </span>
      </div>

      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="category-name">{t("name")}</FieldLabel>
        <Input
          id="category-name"
          maxLength={14}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name?.message && (
          <FieldError>
            {errorMessage(
              errors.name.message === "nameRequired"
                ? "categoryNameRequired"
                : errors.name.message,
            )}
          </FieldError>
        )}
      </Field>

      <section>
        <h3 className="mb-2 text-sm leading-5 font-semibold text-muted-foreground">
          {t("color")}
        </h3>
        <Controller
          control={control}
          name="color"
          render={({ field }) => (
            <CategorySheetFormColors
              value={field.value}
              onChange={field.onChange}
              taken={takenBy("color")}
            />
          )}
        />
        {errors.color?.message && (
          <FieldError>{errorMessage(errors.color.message)}</FieldError>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm leading-5 font-semibold text-muted-foreground">
          {t("icon")}
        </h3>
        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <CategorySheetFormIcons
              value={field.value}
              onChange={field.onChange}
              taken={takenBy("icon")}
            />
          )}
        />
        {errors.icon?.message && (
          <FieldError>{errorMessage(errors.icon.message)}</FieldError>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm leading-5 font-semibold text-muted-foreground">
          {t("entryType")}
        </h3>
        <Controller
          control={control}
          name="entryType"
          render={({ field }) => (
            <RadioGroup
              aria-label={t("entryTypeLabel")}
              value={field.value}
              onValueChange={field.onChange}
            >
              {(["duration", "span"] as const).map((value) => (
                <RadioGroupItem key={value} value={value}>
                  {t(`entryTypes.${value}`)}
                </RadioGroupItem>
              ))}
            </RadioGroup>
          )}
        />
      </section>

      <div className="rounded-row bg-card py-2 pr-2 pl-4 text-body font-semibold shadow-lift">
        <div className="flex min-h-13 items-center justify-between">
          <span>{t("plan")}</span>
          <Controller
            control={control}
            name="minutes"
            render={({ field }) => (
              <Stepper
                value={formatMinutes(field.value)}
                lessLabel={t("less")}
                moreLabel={t("more")}
                lessDisabled={field.value <= PLAN_MIN}
                moreDisabled={field.value >= PLAN_MAX}
                onLess={() =>
                  field.onChange(Math.max(PLAN_MIN, field.value - PLAN_STEP))
                }
                onMore={() =>
                  field.onChange(Math.min(PLAN_MAX, field.value + PLAN_STEP))
                }
              />
            )}
          />
        </div>
        <div className="pt-2 pb-2.5">
          <p className="mb-1.5">{t("days")}</p>
          <Controller
            control={control}
            name="days"
            render={({ field }) => (
              <PlanDays
                value={field.value}
                weekStart={settings?.weekStart ?? 1}
                onChange={field.onChange}
              />
            )}
          />
          {errors.days?.message && (
            <FieldError>{errorMessage(errors.days.message)}</FieldError>
          )}
        </div>
      </div>

      {category && (
        <Button type="button" variant="destructive" onClick={onDelete}>
          {t("delete")}
        </Button>
      )}

      <div className="sticky bottom-0 -mx-5 bg-background px-5 pt-2">
        {formError && (
          <p role="alert" className="mb-2 text-center text-destructive">
            {errorMessage(formError)}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {t(category ? "save" : "add")}
        </Button>
      </div>
    </form>
  );
};
