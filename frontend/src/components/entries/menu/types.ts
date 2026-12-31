import type { Entry } from "@services/entries/types";

export type EntriesMenuProps = {
  // Open while set.
  entry?: Entry;
  onClose: () => void;
  onEdit: (entry: Entry) => void;
  onRepeat: (entry: Entry) => void;
  onRemove: (entry: Entry) => void;
};
