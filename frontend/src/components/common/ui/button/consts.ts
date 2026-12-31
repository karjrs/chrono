import { cva } from "class-variance-authority";

// design/Przycisk.dc.html (56 px, pill) and PrzyciskOkragly.dc.html (round).
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent text-base font-bold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-35 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "border-line text-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-muted",
        destructive:
          "border-destructive text-destructive hover:bg-destructive/10",
        card: "bg-card text-foreground shadow-lift hover:bg-muted",
        soft: "bg-muted text-foreground hover:bg-track",
      },
      size: {
        default: "min-h-14 px-[22px]",
        icon: "size-11",
        "icon-lg": "size-[54px] [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
