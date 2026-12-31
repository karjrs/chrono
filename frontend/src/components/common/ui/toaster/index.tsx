"use client";

import { Check, CircleAlert, Info } from "lucide-react";
import { Toaster as Sonner } from "sonner";

const Toaster = () => (
  <Sonner
    position="bottom-center"
    offset={{ bottom: "calc(114px + env(safe-area-inset-bottom))" }}
    mobileOffset={{
      left: 20,
      right: 20,
      bottom: "calc(114px + env(safe-area-inset-bottom))",
    }}
    // Sonner's phone layout makes the stack 100% wide plus the offset.
    className="w-auto!"
    duration={3000}
    icons={{
      success: <Check size={18} strokeWidth={2.4} className="text-toast-ok" />,
      info: <Info size={18} strokeWidth={2.4} className="text-toast-info" />,
      error: (
        <CircleAlert size={18} strokeWidth={2.4} className="text-toast-error" />
      ),
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast:
          "mx-auto flex w-fit! min-h-11 items-center gap-2.25 rounded-row bg-toast py-2.5 pr-4.5 pl-3.5 text-sm leading-5 font-semibold text-toast-foreground shadow-card",
        icon: "flex shrink-0",
        actionButton:
          "-my-2.5 -mr-2.5 h-11 shrink-0 rounded-row px-2.5 font-bold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
      },
    }}
  />
);

export { Toaster };
