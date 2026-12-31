import { cn } from "@utils/helpers/cn";
import type { InputProps } from "./types";

const Input = ({ className, type, ...props }: InputProps) => (
  <input
    type={type}
    data-slot="input"
    className={cn(
      "h-[50px] w-full min-w-0 rounded-field border border-line bg-card px-4 text-base font-semibold text-foreground transition-colors outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-destructive",
      className,
    )}
    {...props}
  />
);

export { Input };
