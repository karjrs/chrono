import type { LucideIcon } from "lucide-react";

// A link with `href`, else a button.
export type AccountRowProps = {
  href?: string;
  onClick?: () => void;
  Icon: LucideIcon;
  label: string;
  value?: string;
};
