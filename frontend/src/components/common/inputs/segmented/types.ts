import type { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export type SegmentedProps = ComponentProps<typeof RadioGroupPrimitive.Root>;
export type SegmentedItemProps = ComponentProps<
  typeof RadioGroupPrimitive.Item
>;
