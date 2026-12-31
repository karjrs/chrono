import type { ComponentProps } from "react";

export type AlertProps = ComponentProps<"div"> & {
  kind?: "info" | "ok" | "problem";
};
export type AlertActionProps = ComponentProps<"button">;
