import { cn } from "@utils/helpers/cn";
import type { AccountDataActionProps } from "./types";

export const AccountDataAction = ({
  Icon,
  label,
  onClick,
  danger,
}: AccountDataActionProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex min-h-13 w-full items-center gap-3.5 rounded-field text-left text-body leading-5 font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
      danger && "text-destructive",
    )}
  >
    <Icon aria-hidden size={20} />
    <span className="flex-1">{label}</span>
  </button>
);
