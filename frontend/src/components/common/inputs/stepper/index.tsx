import { Button } from "@components/common/ui/button";
import { cn } from "@utils/helpers/cn";
import { Minus, Plus } from "lucide-react";
import type { StepperProps } from "./types";

// design/LicznikGodzin.dc.html: − value +, the value read out when it changes.
const Stepper = ({
  value,
  onLess,
  onMore,
  lessLabel,
  moreLabel,
  lessDisabled,
  moreDisabled,
  className,
}: StepperProps) => (
  <div className={cn("flex items-center text-foreground", className)}>
    <Button
      type="button"
      variant="soft"
      size="icon"
      aria-label={lessLabel}
      disabled={lessDisabled}
      onClick={onLess}
    >
      <Minus size={18} strokeWidth={2.4} aria-hidden />
    </Button>
    <output
      aria-live="polite"
      className="w-[82px] text-center text-sm font-bold whitespace-nowrap"
    >
      {value}
    </output>
    <Button
      type="button"
      variant="soft"
      size="icon"
      aria-label={moreLabel}
      disabled={moreDisabled}
      onClick={onMore}
    >
      <Plus size={18} strokeWidth={2.4} aria-hidden />
    </Button>
  </div>
);

export { Stepper };
