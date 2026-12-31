import { useId } from "react";
import type { AccountSectionProps } from "./types";

// design/Main.dc.html, Konto panel: a muted heading over a card.
export const AccountSection = ({ title, children }: AccountSectionProps) => {
  const id = useId();

  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="mb-2 text-sm leading-5 font-semibold text-muted-foreground"
      >
        {title}
      </h2>
      <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
        {children}
      </div>
    </section>
  );
};
