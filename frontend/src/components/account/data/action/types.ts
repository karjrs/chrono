import type { LucideIcon } from "lucide-react";

export type AccountDataActionProps = {
  Icon: LucideIcon;
  label: string;
  onClick: () => void;
  danger?: boolean;
};
