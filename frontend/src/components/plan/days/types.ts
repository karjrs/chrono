export type PlanDaysProps = {
  // 1 Monday … 7 Sunday.
  value: number[];
  weekStart: 0 | 1;
  onChange: (days: number[]) => void;
};
