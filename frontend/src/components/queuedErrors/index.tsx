"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";

// A change made offline was already on screen and the form closed, so when it
// fails later (sent from the queue, also after a restart) say so here.
export const QueuedErrors = () => {
  const t = useTranslations("errors");
  const queryClient = useQueryClient();

  useEffect(() => {
    const queued = new WeakSet<object>();
    return queryClient.getMutationCache().subscribe((event) => {
      const { mutation } = event;
      if (!mutation) return;
      if (mutation.state.isPaused) queued.add(mutation);
      if (
        event.type === "updated" &&
        event.action.type === "error" &&
        queued.has(mutation)
      ) {
        toast.error(t("queuedFailed"));
      }
    });
  }, [queryClient, t]);

  return null;
};
