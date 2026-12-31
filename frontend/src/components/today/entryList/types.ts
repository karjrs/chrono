import type { Entry } from "@services/entries/types";

export type TodayEntryListProps = {
  entries: Entry[];
  onEdit: (entry: Entry) => void;
};
