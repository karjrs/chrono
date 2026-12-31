"use client";

import { cn } from "@utils/helpers/cn";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { RadioGroupItemProps, RadioGroupProps } from "./types";

// design/WyborPojedynczy.dc.html; Radix adds arrow-key moves between options.
const RadioGroup = ({ className, ...props }: RadioGroupProps) => (
  <RadioGroupPrimitive.Root
    data-slot="radio-group"
    className={cn("flex flex-col", className)}
    {...props}
  />
);

// The option's text goes in `children` and names the radio.
const RadioGroupItem = ({
  className,
  children,
  ...props
}: RadioGroupItemProps) => (
  <RadioGroupPrimitive.Item
    data-slot="radio-group-item"
    className={cn(
      "group/radio flex h-11 items-center gap-3 rounded-field text-[15px] font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
      className,
    )}
    {...props}
  >
    <span
      aria-hidden
      className="size-[22px] shrink-0 rounded-full border-2 border-line bg-card group-data-[state=checked]/radio:border-[7px] group-data-[state=checked]/radio:border-foreground"
    />
    {children}
  </RadioGroupPrimitive.Item>
);

export { RadioGroup, RadioGroupItem };
