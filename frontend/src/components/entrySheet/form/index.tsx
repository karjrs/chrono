"use client";

import { Calendar } from "@components/calendar";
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
import { Switch } from "@components/common/inputs/switch";
import { Textarea } from "@components/common/inputs/textarea";
import { Alert } from "@components/common/ui/alert";
import { BottomSheetFooter } from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import { PlanDays } from "@components/plan/days";
import { TimePicker } from "@components/timePicker";
import { TimePickerField } from "@components/timePicker/field";
import { toMinutes, useEntryForm } from "@forms/entries";
import type { EntryFormValues } from "@forms/entries/types";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useDayLabel } from "@hooks/time/useDayLabel";
import { useTimeText } from "@hooks/time/useTimeText";
import { useEntries } from "@services/entries";
import { useCreateEntry } from "@services/entries/create";
import type { Category } from "@services/entries/types";
import { useUpdateEntry } from "@services/entries/update";
import { useCreateSaved } from "@services/saved/create";
import { useDeleteSaved } from "@services/saved/delete";
import { useUpdateSaved } from "@services/saved/update";
import { onlineManager } from "@tanstack/react-query";
import { calm } from "@utils/helpers/calm";
import { pickVars } from "@utils/helpers/categoryVars";
import { aloud } from "@utils/helpers/formatMinutes";
import { getFieldErrors } from "@utils/helpers/getFieldErrors";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import {
  fromTimeInput,
  spanMinutes,
  toClock,
  toTimeInput,
} from "@utils/helpers/span";
import { suggestNames } from "@utils/helpers/suggestNames";
import type { TimeValue } from "@utils/helpers/timeRange/types";
import { CalendarDays, ChevronRight, SquarePen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { HOURS, HOURS_FALLBACK } from "./consts";
import type { EntryPick, EntrySheetFormProps } from "./types";

const FIELDS = ["category", "name", "minutes", "date", "to"] as const;

export const EntrySheetForm = ({
  date,
  category: asked,
  hidden = [],
  entryType = {},
  weekStart = 1,
  entry,
  routine,
  onSaved,
  onDelete,
  onRoutine,
  picking,
  onPicking,
  draft,
  onDraft,
}: EntrySheetFormProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entrySheet.form");
  const formId = useId();
  const { ids } = useCategoryInfo();
  const errorMessage = useErrorMessage();
  const createEntry = useCreateEntry();
  const updateEntry = useUpdateEntry();
  const createSaved = useCreateSaved();
  const updateSaved = useUpdateSaved();
  const deleteSaved = useDeleteSaved();
  const edited = routine === "new" ? undefined : routine;
  // A routine fills the form like an entry, without a day and a note.
  const source = entry ?? (edited && { ...edited, date, note: "" });
  const today = toLocalDate();
  const recent =
    useEntries({ from: shiftDay(today, -29), to: today }).data ?? [];
  const ideas = (of: Category) =>
    suggestNames(recent, of, t.has(`ideas.${of}`) ? t.raw(`ideas.${of}`) : []);
  // The last hours of the category, else its usual ones.
  const hoursOf = (of: Category) => {
    const last = [...recent]
      .filter((other) => other.category === of && other.from != null)
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          b.createdAt.localeCompare(a.createdAt),
      )[0];
    return last?.from != null && last.to != null
      ? { from: toTimeInput(last.from), to: toTimeInput(last.to) }
      : (HOURS[of] ?? HOURS_FALLBACK);
  };
  const spanFor = (of: Category) =>
    entryType[of] === "span" ? { span: true, ...hoursOf(of) } : { span: false };
  const shown = ids.filter(
    (other) => !hidden.includes(other) || other === source?.category,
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
    source
      ? {
          category: source.category,
          name: source.name,
          hours: String(Math.floor(source.minutes / 60)),
          minutes: String(source.minutes % 60),
          date: source.date,
          note: source.note,
          // An entry keeps the way it was made in, whatever its category's now.
          ...(source.from != null && source.to != null
            ? {
                span: true,
                from: toTimeInput(source.from),
                to: toTimeInput(source.to),
              }
            : { span: false, from: "", to: "" }),
          auto: !!edited?.auto,
          autoDays: edited?.auto?.days ?? [1, 2, 3, 4, 5, 6, 7],
        }
      : draft
        ? (({ noteOpen: _, dayPicked, ...values }) => ({
            ...values,
            date: dayPicked ? values.date : date,
          }))(draft)
        : {
            category,
            name: ideas(category)[0] ?? "",
            hours: "",
            minutes: "",
            date,
            note: "",
            from: "",
            to: "",
            auto: false,
            autoDays: [1, 2, 3, 4, 5, 6, 7],
            ...spanFor(category),
          },
  );
  const picked = useWatch({ control, name: "category" });
  const day = useWatch({ control, name: "date" });
  const span = useWatch({ control, name: "span" });
  const auto = useWatch({ control, name: "auto" });
  const from = useWatch({ control, name: "from" });
  const to = useWatch({ control, name: "to" });
  const locale = useLocale();
  const [formError, setFormError] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(
    Boolean(entry?.note) || !!draft?.noteOpen,
  );
  const values = useWatch({ control }) as EntryFormValues;
  const dirty = Object.keys(dirtyFields).length > 0;
  const dayPicked = !!dirtyFields.date || !!draft?.dayPicked;
  useEffect(() => {
    if (dirty) onDraft?.({ ...values, noteOpen, dayPicked });
  }, [dirty, values, noteOpen, dayPicked, onDraft]);
  const noteOpenedByTap = useRef(false);
  const dayLabel = useDayLabel(today);
  const dayText = `${dayLabel(day)}${day.slice(0, 4) === today.slice(0, 4) ? "" : ` ${day.slice(0, 4)}`}`;
  // Back from a picker, focus returns to the field that opened it.
  const opener = useRef<HTMLButtonElement | null>(null);
  const lengthButton = useRef<HTMLButtonElement>(null);
  const wasPicking = useRef(picking);
  useEffect(() => {
    if (wasPicking.current && !picking) opener.current?.focus();
    wasPicking.current = picking;
  }, [picking]);
  const tTime = useTranslations("common.timePicker");
  const length = toMinutes(values);
  const ends = {
    from: fromTimeInput(from || hoursOf(picked).from),
    to: fromTimeInput(to || hoursOf(picked).to),
  };
  // The time being picked, put in the form only on "Done".
  const [pending, setPending] = useState<TimeValue>({ from: 0, to: 0 });
  const open = (pick: EntryPick) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    if (pick === "length") setPending({ from: 0, to: length });
    if (pick === "hours") setPending(ends);
    onPicking?.(pick);
  };
  const keep = () => {
    const set = { shouldDirty: true, shouldValidate: true };
    if (picking === "length") {
      setValue("hours", String(Math.floor(pending.to / 60)), set);
      setValue("minutes", String(pending.to % 60), set);
    } else {
      setValue("from", toTimeInput(pending.from), set);
      setValue("to", toTimeInput(pending.to), set);
    }
    onPicking?.();
  };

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

  const submit = handleSubmit(
    async ({
      hours,
      minutes,
      name,
      span,
      from,
      to,
      auto,
      autoDays,
      ...values
    }) => {
      setFormError(null);
      const ends = { from: fromTimeInput(from), to: fromTimeInput(to) };
      const input = {
        ...values,
        name: name || t("noName"),
        ...(span
          ? { ...ends, minutes: spanMinutes(values.date, ends.from, ends.to) }
          : { minutes: toMinutes({ hours, minutes }) }),
      };
      if (routine) {
        const template = {
          category: input.category,
          name: input.name,
          minutes: input.minutes,
          from: span ? ends.from : null,
          to: span ? ends.to : null,
          // On from tomorrow, never back; a routine already on keeps its days
          // filled.
          auto: auto
            ? {
                days: [...autoDays].sort((a, b) => a - b),
                since: edited?.auto?.since ?? shiftDay(today, 1),
                doneTo: edited?.auto?.doneTo ?? today,
              }
            : null,
        };
        const onError = () => toast.error(errorMessage("unexpected"));
        if (edited) {
          updateSaved.mutate({ id: edited.id, ...template }, { onError });
        } else {
          createSaved.mutate(
            { id: crypto.randomUUID(), ...template },
            { onError },
          );
        }
        onRoutine?.(input.name, edited ? "saved" : "added");
        return;
      }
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
    },
    // A missing time: the form scrolls to its field.
    (invalid) => {
      if (invalid.hours || invalid.minutes) lengthButton.current?.focus();
    },
  );

  const weekday = (of: string) =>
    new Intl.DateTimeFormat(locale, { weekday: "long" }).format(
      fromLocalDate(of),
    );
  // "Środa 1 h, czwartek 7 h": the two days of an entry over midnight.
  const splitText = (date: string, start: number, end: number) => {
    const first = weekday(shiftDay(date, -1));
    return [
      `${first.charAt(0).toUpperCase()}${first.slice(1)} ${formatMinutes(24 * 60 - start)}`,
      `${weekday(date)} ${formatMinutes(end)}`,
    ].join(", ");
  };

  const durationError = errors.hours?.message ?? errors.minutes?.message;
  const busy = createEntry.isPending || updateEntry.isPending;

  return (
    <>
      {(picking === "length" || picking === "hours") && (
        <>
          <TimePicker
            one={picking === "length"}
            value={pending}
            category={picked}
            onChange={setPending}
            dayFrom={routine ? undefined : weekday(shiftDay(day, -1))}
            dayTo={routine ? undefined : weekday(day)}
          />
          <BottomSheetFooter>
            <Button
              type="button"
              className="w-full"
              disabled={picking === "length" && pending.to === 0}
              onClick={keep}
            >
              {tTime("done")}
            </Button>
          </BottomSheetFooter>
        </>
      )}
      {picking === "day" && (
        <Calendar
          level="day"
          dayOnly
          selected={day}
          today={today}
          weekStart={weekStart}
          onPick={(pick, final) => {
            if (!final) return;
            setValue("date", pick.from, {
              shouldDirty: true,
              shouldValidate: true,
            });
            window.setTimeout(() => onPicking?.(), calm() ? 0 : 200);
          }}
        />
      )}
      <form
        id={formId}
        onSubmit={submit}
        hidden={!!picking}
        style={pickVars(picked)}
        className="flex flex-col gap-3.5"
      >
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">{t("nameLabel")}</FieldLabel>
          <Input
            id="name"
            placeholder={t("noName")}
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
                  // Swap an empty or suggested name, never one the user typed.
                  const name = values.name.trim();
                  if (!name || ideas(field.value).includes(name))
                    setValue("name", ideas(next)[0] ?? "");
                  field.onChange(next);
                  if (!entry) {
                    const { span, ...hours } = spanFor(next);
                    setValue("span", span);
                    if ("from" in hours) {
                      setValue("from", hours.from);
                      setValue("to", hours.to);
                    }
                  }
                }}
              />
            )}
          />
          {errors.category?.message && (
            <FieldError>{errorMessage(errors.category.message)}</FieldError>
          )}
        </FieldSet>

        {!routine && (
          <Field data-invalid={!!errors.date}>
            <FieldLabel htmlFor="date">
              {t(span ? "endDateLabel" : "dateLabel")}
            </FieldLabel>
            <button
              id="date"
              type="button"
              aria-invalid={!!errors.date}
              aria-label={t("dateOpen", {
                label: t(span ? "endDateLabel" : "dateLabel"),
                day: dayText,
              })}
              onClick={open("day")}
              className="flex h-12.5 w-full items-center gap-3 rounded-field border border-line bg-card px-4 text-left text-base font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            >
              <CalendarDays aria-hidden className="size-5 shrink-0" />
              <span className="flex-1">{dayText}</span>
              <ChevronRight aria-hidden className="size-4.5 shrink-0" />
            </button>
            {errors.date?.message && (
              <FieldError>{errorMessage(errors.date.message)}</FieldError>
            )}
          </Field>
        )}

        {span ? (
          <TimePickerField
            label={tTime("hoursLabel")}
            text={`${toClock(ends.from)}–${toClock(ends.to)}`}
            aside={formatMinutes(spanMinutes(day, ends.from, ends.to))}
            under={
              ends.from >= ends.to && ends.to > 0 && !routine
                ? splitText(day, ends.from, ends.to)
                : undefined
            }
            error={errors.to?.message && errorMessage(errors.to.message)}
            aria-label={tTime("hoursSay", {
              from: toClock(ends.from),
              to: toClock(ends.to),
              total: aloud(formatMinutes(spanMinutes(day, ends.from, ends.to))),
            })}
            onOpen={open("hours")}
          />
        ) : (
          <TimePickerField
            ref={lengthButton}
            label={t("durationLabel")}
            text={length ? formatMinutes(length) : tTime("pickLength")}
            empty={!length}
            error={durationError && errorMessage(durationError)}
            aria-label={tTime("lengthSay", {
              text: length ? aloud(formatMinutes(length)) : tTime("noLength"),
            })}
            onOpen={open("length")}
          />
        )}

        {routine && (
          <div className="rounded-row bg-card px-4 pt-1.5 pb-2.5 shadow-lift">
            <div className="flex min-h-14.5 items-center gap-3.5">
              <div className="flex-1">
                <p id="auto-label" className="text-body leading-5 font-bold">
                  {t("autoLabel")}
                </p>
                <p className="text-note leading-4.5 font-medium text-muted-foreground">
                  {t("autoSub")}
                </p>
              </div>
              <Controller
                control={control}
                name="auto"
                render={({ field }) => (
                  <Switch
                    aria-labelledby="auto-label"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
            {auto && (
              <Controller
                control={control}
                name="autoDays"
                render={({ field }) => (
                  <PlanDays
                    value={field.value}
                    weekStart={weekStart}
                    onChange={(days) =>
                      days.length
                        ? field.onChange(days)
                        : toast.info(t("oneDay"))
                    }
                  />
                )}
              />
            )}
          </div>
        )}

        {routine ? null : noteOpen ? (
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

        {!picking && (
          <BottomSheetFooter>
            <div className="grid auto-cols-fr grid-flow-col gap-2.5">
              {(entry || edited) && (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={busy}
                  onClick={() => {
                    if (entry) return onDelete(entry);
                    if (!edited) return;
                    deleteSaved.mutate(edited.id, {
                      onError: () => toast.error(errorMessage("unexpected")),
                    });
                    onRoutine?.(edited.name, "deleted");
                  }}
                >
                  {t("delete")}
                </Button>
              )}
              <Button type="submit" form={formId} disabled={busy}>
                {t(entry || edited ? "save" : "add")}
              </Button>
            </div>
          </BottomSheetFooter>
        )}
        {formError && (
          <Alert kind="problem" role="alert">
            {t("saveFailed")}
          </Alert>
        )}
      </form>
    </>
  );
};
