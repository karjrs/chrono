import { cn } from "@utils/helpers/cn";
import type { TextareaProps } from "./types";

// design/PoleNotatki.dc.html
const Textarea = ({ className, ...props }: TextareaProps) => (
  <textarea
    data-slot="textarea"
    className={cn(
      "h-24 w-full resize-none rounded-field border border-line bg-card px-4 py-[13px] text-base leading-[23px] font-medium text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-destructive",
      className,
    )}
    {...props}
  />
);

export { Textarea };
