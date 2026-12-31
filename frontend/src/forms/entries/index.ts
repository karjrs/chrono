import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { defaultValues } from "./consts";
import { schema } from "./schema";
import type { EntryFormValues } from "./types";

// Total minutes of the form's hours + minutes fields.
export const toMinutes = ({
  hours,
  minutes,
}: Pick<EntryFormValues, "hours" | "minutes">) =>
  Number(hours || 0) * 60 + Number(minutes || 0);

export const useEntryForm = (
  initialValues: EntryFormValues = defaultValues,
) => {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    control,
    formState: { errors, dirtyFields },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  return {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    control,
    errors,
    dirtyFields,
  };
};
