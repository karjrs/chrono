import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { defaultValues } from "./consts";
import { schema } from "./schema";
import type { EntryFormValues } from "./types";

export const useEntryForm = (
  initialValues: EntryFormValues = defaultValues,
) => {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  return { register, handleSubmit, setError, reset, control, errors };
};
