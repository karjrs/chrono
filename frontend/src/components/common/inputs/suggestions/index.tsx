import { cn } from "@utils/helpers/cn";
import type { SuggestionsProps } from "./types";

// design/Podpowiedzi.dc.html: one tap fills the field.
const Suggestions = ({ items, onPick, className }: SuggestionsProps) => (
  <div className={cn("flex flex-wrap gap-2", className)}>
    {items.map((item) => (
      <button
        key={item}
        type="button"
        onClick={() => onPick(item)}
        className="h-11 rounded-full bg-muted px-[15px] text-sm font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {item}
      </button>
    ))}
  </div>
);

export { Suggestions };
