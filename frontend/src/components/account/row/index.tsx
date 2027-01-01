import { Link } from "@i18n/navigation";
import { ChevronRight } from "lucide-react";
import type { AccountRowProps } from "./types";

const ROW =
  "flex min-h-13 w-full items-center gap-3.5 rounded-field text-left text-body leading-5 font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export const AccountRow = ({
  href,
  onClick,
  Icon,
  label,
  value,
  plain,
}: AccountRowProps) => {
  const content = (
    <>
      <Icon aria-hidden size={20} />
      <span className="flex-1">{label}</span>
      {value && (
        <span className="text-sm font-medium text-muted-foreground">
          {value}
        </span>
      )}
      {!plain && (
        <ChevronRight aria-hidden size={18} className="text-muted-foreground" />
      )}
    </>
  );

  return href ? (
    <Link href={href} className={ROW}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={ROW}>
      {content}
    </button>
  );
};
