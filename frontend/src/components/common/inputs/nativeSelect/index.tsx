import { cn } from "@utils/helpers/cn";
import { ChevronDown } from "lucide-react";
import type { NativeSelectProps } from "./types";

// design/PoleListy.dc.html; the native picker is the best one on a phone.
const NativeSelect = ({ className, ...props }: NativeSelectProps) => (
  <div data-slot="native-select-wrapper" className="relative w-full">
    <select
      data-slot="native-select"
      className={cn(
        "h-[50px] w-full min-w-0 appearance-none rounded-field border border-line bg-card pr-11 pl-4 text-base font-semibold text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
    <ChevronDown
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-foreground"
    />
  </div>
);

export { NativeSelect };
