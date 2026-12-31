import type { AlertDialog } from "radix-ui";
import type { ComponentProps } from "react";

export type AlertDialogContentProps = ComponentProps<
  typeof AlertDialog.Content
>;
export type AlertDialogTitleProps = ComponentProps<typeof AlertDialog.Title>;
export type AlertDialogDescriptionProps = ComponentProps<
  typeof AlertDialog.Description
>;
export type AlertDialogFooterProps = ComponentProps<"div">;
