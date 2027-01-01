import { FieldError, FieldLabel } from "@components/common/forms/field";
import { cn } from "@utils/helpers/cn";
import { ChevronRight, Clock } from "lucide-react";
import { useId } from "react";
import type { TimePickerFieldProps } from "./types";

// The field that opens the time picker: "Ile czasu?" or "Godziny".
export const TimePickerField = ({
  label,
  text,
  empty,
  aside,
  under,
  error,
  onOpen,
  ref,
  ...props
}: TimePickerFieldProps) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <button
        ref={ref}
        id={id}
        type="button"
        aria-label={props["aria-label"]}
        aria-invalid={!!error}
        onClick={onOpen}
        className={cn(
          "flex h-12.5 w-full items-center gap-3 rounded-field border border-line bg-card px-4 text-left text-base font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          error && "border-2 border-destructive",
        )}
      >
        <Clock aria-hidden className="size-5 shrink-0" />
        <span
          className={cn(
            "flex-1 tabular-nums",
            empty && "text-muted-foreground",
          )}
        >
          {text}
        </span>
        {aside && (
          <span className="text-sm text-muted-foreground">{aside}</span>
        )}
        <ChevronRight aria-hidden className="size-4.5 shrink-0" />
      </button>
      {under && (
        <p className="text-sm leading-5 font-medium text-muted-foreground">
          {under}
        </p>
      )}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
};
