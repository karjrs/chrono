import { Check, CircleAlert, Info } from "lucide-react";

export const ALERT_KINDS = {
  info: { Icon: Info, className: "bg-muted text-foreground" },
  ok: { Icon: Check, className: "bg-cat-recovery text-primary-foreground" },
  problem: { Icon: CircleAlert, className: "bg-destructive text-card" },
};
