import type { DropdownMenu } from "radix-ui";
import type { ComponentProps } from "react";

export type DropdownMenuContentProps = ComponentProps<
  typeof DropdownMenu.Content
>;
export type DropdownMenuItemProps = ComponentProps<typeof DropdownMenu.Item> & {
  variant?: "default" | "destructive";
};
