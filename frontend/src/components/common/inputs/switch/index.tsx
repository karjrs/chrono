"use client";

import { cn } from "@utils/helpers/cn";
import { Switch as SwitchPrimitive } from "radix-ui";
import type { SwitchProps } from "./types";

const Switch = ({ className, ...props }: SwitchProps) => (
  <SwitchPrimitive.Root
    data-slot="switch"
    className={cn(
      "group/switch flex h-11 w-13 shrink-0 items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="flex h-8 w-full rounded-full bg-line p-1 transition-colors duration-300 group-data-[state=checked]/switch:justify-end group-data-[state=checked]/switch:bg-pick-on">
      <SwitchPrimitive.Thumb className="size-6 rounded-full bg-pick-thumb shadow-thumb" />
    </span>
  </SwitchPrimitive.Root>
);

export { Switch };
