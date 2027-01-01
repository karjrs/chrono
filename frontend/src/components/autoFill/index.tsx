"use client";

import { ENTRIES_KEY } from "@services/entries/consts";
import { SAVED_KEY } from "@services/saved/consts";
import type { Saved } from "@services/saved/types";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { toLocalDate } from "@utils/helpers/localDate";
import { nextFill } from "@utils/helpers/nextFill";
import { useEffect } from "react";
import { FILL_GAP } from "./consts";

// Automatic routines add their entries when the app opens or comes back, and
// while it stays open when one falls due. The server fills every owed day; it
// needs the phone's day and minute.
// Outside the component: a remount (Strict Mode, a new page) keeps the gap.
let last = 0;

export const AutoFill = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const fill = async () => {
      if (
        document.visibilityState !== "visible" ||
        !onlineManager.isOnline() ||
        Date.now() - last < FILL_GAP
      )
        return;
      last = Date.now();
      const now = new Date();
      try {
        const { added } = await api<{ added: number }>("/saved/fill", {
          method: "POST",
          body: JSON.stringify({
            today: toLocalDate(now),
            minute: now.getHours() * 60 + now.getMinutes(),
          }),
        });
        queryClient.invalidateQueries({ queryKey: [SAVED_KEY] });
        if (added) queryClient.invalidateQueries({ queryKey: [ENTRIES_KEY] });
      } catch {
        // Tried again on the next return to the app.
        last = 0;
      }
    };
    let due: ReturnType<typeof setTimeout> | undefined;
    let live = true;
    const plan = () => {
      clearTimeout(due);
      if (!live) return;
      const saved = queryClient.getQueryData<Saved[]>([SAVED_KEY]) ?? [];
      due = setTimeout(() => {
        last = 0;
        fill().then(plan);
      }, nextFill(new Date(), saved) + 1000);
    };
    const onReturn = () => fill().then(plan);
    onReturn();
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      live = false;
      clearTimeout(due);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [queryClient]);

  return null;
};
