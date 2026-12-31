import { ArrowDown, ArrowUp } from "lucide-react";
import type { TodayPreviewTileProps } from "./types";

export const TodayPreviewTile = ({
  label,
  value,
  delta,
  dir,
}: TodayPreviewTileProps) => {
  const Icon = dir === "up" ? ArrowUp : ArrowDown;
  return (
    <div className="flex min-h-29.5 flex-col gap-1 rounded-card bg-card p-4 text-foreground shadow-lift">
      <span className="text-note leading-4.5 font-semibold text-muted-foreground">
        {label}
      </span>
      <span className="font-display text-2xl leading-7.5 font-semibold">
        {value}
      </span>
      <span className="flex gap-1 text-note leading-4.5 font-semibold">
        {dir && <Icon aria-hidden size={16} className="shrink-0" />}
        {delta}
      </span>
    </div>
  );
};
