"use client";

import { Check, CircleAlert, Info } from "lucide-react";
import { Toaster as Sonner } from "sonner";

// design/Toast.dc.html. Show one with `toast.success(text)` (or info / error)
// from "sonner"; it announces itself politely and goes away by itself.
const Toaster = () => (
  <Sonner
    position="bottom-center"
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
          "mx-auto flex w-fit min-h-11 items-center gap-[9px] rounded-row bg-toast py-2.5 pr-[18px] pl-3.5 text-sm leading-5 font-semibold text-toast-foreground shadow-card",
        icon: "flex shrink-0",
      },
    }}
  />
);

export { Toaster };
