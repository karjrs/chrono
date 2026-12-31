"use client";

import { cn } from "@utils/helpers/cn";
import { Dialog } from "radix-ui";
import type { SheetContentProps, SheetTitleProps } from "./types";

// design/DS05Nakladki: a sheet from the bottom, the first choice for most
// actions; tapping the backdrop closes it. Radix keeps focus inside, closes on
// Escape and returns focus.
const Sheet = Dialog.Root;
const SheetTrigger = Dialog.Trigger;
const SheetClose = Dialog.Close;

const SheetContent = ({ className, ...props }: SheetContentProps) => (
  <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim" />
    <Dialog.Content
      data-slot="sheet-content"
      aria-describedby={undefined}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[calc(100dvh-1.25rem)] w-full max-w-[480px] flex-col gap-3.5 overflow-y-auto rounded-t-[32px] bg-background px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground outline-none",
        className,
      )}
      {...props}
    />
  </Dialog.Portal>
);

const SheetTitle = ({ className, ...props }: SheetTitleProps) => (
  <Dialog.Title
    data-slot="sheet-title"
    className={cn("font-display text-2xl leading-8 font-semibold", className)}
    {...props}
  />
);

export { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger };
