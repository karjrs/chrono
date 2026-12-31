"use client";

import { cn } from "@utils/helpers/cn";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import type { DropdownMenuContentProps, DropdownMenuItemProps } from "./types";

// design/MenuKontekstowe.dc.html + AkcjeWpisu.dc.html: opened from the
// three-dots button of an entry.
const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const DropdownMenuContent = ({
  className,
  align = "end",
  sideOffset = 4,
  ...props
}: DropdownMenuContentProps) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      data-slot="dropdown-menu-content"
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-[220px] rounded-row bg-card p-1.5 text-foreground shadow-card outline-none",
        className,
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
);

const DropdownMenuItem = ({
  className,
  variant = "default",
  ...props
}: DropdownMenuItemProps) => (
  <DropdownMenuPrimitive.Item
    data-slot="dropdown-menu-item"
    data-variant={variant}
    className={cn(
      "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-3 text-[15px] font-bold outline-none select-none focus:bg-muted data-[variant=destructive]:text-destructive data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
      className,
    )}
    {...props}
  />
);

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
};
