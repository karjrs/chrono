"use client";

import { cn } from "@utils/helpers/cn";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { AccountHelpQuestionProps } from "./types";

export const AccountHelpQuestion = ({
  ask,
  answer,
  open = false,
}: AccountHelpQuestionProps) => {
  const [on, setOn] = useState(open);
  const id = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={on}
        aria-controls={id}
        onClick={() => setOn(!on)}
        className="flex min-h-13 w-full items-center gap-3.5 rounded-field py-1.5 text-left text-body leading-5 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex-1">{ask}</span>
        <ChevronDown
          aria-hidden
          size={18}
          className={cn("text-muted-foreground", on && "rotate-180")}
        />
      </button>
      {on && (
        <p
          id={id}
          className="pb-3.5 text-sm leading-5.25 font-medium text-muted-foreground"
        >
          {answer}
        </p>
      )}
    </div>
  );
};
