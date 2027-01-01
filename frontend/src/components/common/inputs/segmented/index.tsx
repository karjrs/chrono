"use client";

import { cn } from "@utils/helpers/cn";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { SegmentedItemProps, SegmentedProps } from "./types";

const Segmented = ({ className, ...props }: SegmentedProps) => (
  <RadioGroupPrimitive.Root
    data-slot="segmented"
    orientation="horizontal"
    className={cn(
      "grid h-11 auto-cols-fr grid-flow-col rounded-full bg-muted p-1",
      className,
    )}
    {...props}
  />
);

const SegmentedItem = ({
  className,
  children,
  ...props
}: SegmentedItemProps) => (
  <RadioGroupPrimitive.Item
    data-slot="segmented-item"
    className={cn(
      "relative rounded-full text-note font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 data-[state=checked]:bg-pick data-[state=checked]:text-pick-foreground",
      className,
    )}
    {...props}
  >
    <span aria-hidden className="absolute inset-x-0 -inset-y-1" />
    {children}
  </RadioGroupPrimitive.Item>
);

export { Segmented, SegmentedItem };
