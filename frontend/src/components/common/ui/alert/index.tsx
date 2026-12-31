import { cn } from "@utils/helpers/cn";
import { ALERT_KINDS } from "./consts";
import type { AlertActionProps, AlertProps } from "./types";

// design/Komunikat.dc.html: stays on screen while the matter is current
// (a toast goes away by itself).
const Alert = ({
  kind = "problem",
  className,
  children,
  ...props
}: AlertProps) => {
  const { Icon, className: iconClassName } = ALERT_KINDS[kind];

  return (
    <div
      data-slot="alert"
      className={cn(
        "flex gap-3 rounded-row bg-card py-3.5 pr-4 pl-3.5 text-sm leading-5 font-medium text-foreground shadow-lift",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          iconClassName,
        )}
      >
        <Icon size={18} strokeWidth={2.4} />
      </span>
      <div className="flex-1 pt-2">{children}</div>
    </div>
  );
};

const AlertAction = ({ className, ...props }: AlertActionProps) => (
  <button
    type="button"
    className={cn(
      "-mb-2 block h-11 font-bold underline underline-offset-[3px]",
      className,
    )}
    {...props}
  />
);

export { Alert, AlertAction };
