import { cn } from "@utils/helpers/cn";
import type { BadgeProps } from "./types";

// design/Pastylka.dc.html: short info, not tappable.
const Badge = ({ className, ...props }: BadgeProps) => (
  <span
    data-slot="badge"
    className={cn(
      "inline-block rounded-[10px] bg-muted px-2.5 text-xs leading-5 font-semibold whitespace-nowrap text-foreground",
      className,
    )}
    {...props}
  />
);

export { Badge };
