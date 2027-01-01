import { BottomSheetFooter } from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import type { CalendarFooterProps } from "./types";

export const CalendarFooter = ({ hint, now, onNow }: CalendarFooterProps) => (
  <BottomSheetFooter>
    <div className="flex items-center justify-between gap-4">
      <p
        aria-live="polite"
        className="min-w-0 flex-1 text-note leading-4.5 font-semibold text-balance text-muted-foreground"
      >
        {hint}
      </p>
      <Button
        type="button"
        variant="secondary"
        onClick={onNow}
        className="min-h-11 border-2 border-foreground text-body"
      >
        {now}
      </Button>
    </div>
  </BottomSheetFooter>
);
