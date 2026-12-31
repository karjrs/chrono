import { Link } from "@i18n/navigation";
import { ChevronRight } from "lucide-react";
import type { AccountRowProps } from "./types";

export const AccountRow = ({ href, Icon, label, value }: AccountRowProps) => (
  <Link
    href={href}
    className="flex min-h-13 w-full items-center gap-3.5 rounded-field text-left text-body leading-5 font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <Icon aria-hidden size={20} />
    <span className="flex-1">{label}</span>
    {value && (
      <span className="text-sm font-medium text-muted-foreground">{value}</span>
    )}
    <ChevronRight aria-hidden size={18} className="text-muted-foreground" />
  </Link>
);
