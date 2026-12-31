import type { Entry } from "@services/entries/types";

export type EntriesRowProps = {
  entry: Entry;
  onEdit: () => void;
  onMore?: () => void;
};
