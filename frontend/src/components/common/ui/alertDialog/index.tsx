"use client";

import { cn } from "@utils/helpers/cn";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type {
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogTitleProps,
} from "./types";

// design/Potwierdzenie.dc.html: only when something can't be undone, at most
// two buttons. Put Buttons inside AlertDialogCancel / AlertDialogAction with asChild.
const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
const AlertDialogCancel = AlertDialogPrimitive.Cancel;
const AlertDialogAction = AlertDialogPrimitive.Action;

const AlertDialogContent = ({
  className,
  children,
  ...props
}: AlertDialogContentProps) => (
  <AlertDialogPrimitive.Portal>
    <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim" />
    <AlertDialogPrimitive.Content
      data-slot="alert-dialog-content"
      className={cn(
        "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2.5rem)] max-w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-card bg-background px-5 pt-6 pb-5 text-center text-foreground shadow-card outline-none",
        className,
      )}
      {...props}
    >
      {children}
    </AlertDialogPrimitive.Content>
  </AlertDialogPrimitive.Portal>
);

const AlertDialogTitle = ({ className, ...props }: AlertDialogTitleProps) => (
  <AlertDialogPrimitive.Title
    className={cn(
      "font-display text-xl leading-[26px] font-semibold",
      className,
    )}
    {...props}
  />
);

const AlertDialogDescription = ({
  className,
  ...props
}: AlertDialogDescriptionProps) => (
  <AlertDialogPrimitive.Description
    className={cn(
      "mt-1.5 mb-5 text-sm leading-5 font-medium text-muted-foreground",
      className,
    )}
    {...props}
  />
);

const AlertDialogFooter = ({ className, ...props }: AlertDialogFooterProps) => (
  <div
    className={cn("grid auto-cols-fr grid-flow-col gap-2.5", className)}
    {...props}
  />
);

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
};
