"use client";

import { BottomSheet } from "@components/common/ui/bottomSheet";
import { calm } from "@utils/helpers/calm";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Calendar } from "..";
import type { CalendarPick, CalendarView } from "../types";
import type { CalendarSheetProps } from "./types";

export const CalendarSheet = ({
  open,
  onClose,
  onPick,
  ...calendar
}: CalendarSheetProps) => {
  const t = useTranslations("calendar");
  const [view, setView] = useState<CalendarView>("days");
  const pending = useRef<CalendarPick>(undefined);
  const name =
    view === "days"
      ? calendar.level === "week"
        ? "week"
        : "day"
      : view === "months"
        ? "month"
        : "year";

  return (
    <BottomSheet
      open={open}
      onClose={() => {
        if (pending.current && !calendar.dayOnly) onPick(pending.current);
        pending.current = undefined;
        onClose();
      }}
      label={t(`name.${name}`)}
      tone="card"
      grab="all"
    >
      {open && (
        <Calendar
          {...calendar}
          onView={setView}
          onPick={(pick, final) => {
            if (!final) {
              pending.current = pick;
              return;
            }
            pending.current = undefined;
            onPick(pick);
            // The selection shows for a moment before the sheet goes down.
            window.setTimeout(onClose, calm() ? 0 : 200);
          }}
        />
      )}
    </BottomSheet>
  );
};
