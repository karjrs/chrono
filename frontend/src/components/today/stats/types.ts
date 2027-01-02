import type { GaugeNumbersArgs } from "@hooks/entries/useGaugeNumbers/types";
import type { Settings } from "@services/settings/types";

export type TodayStatsProps = GaugeNumbersArgs & {
  numbers: Settings["numbers"];
};
