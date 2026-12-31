import type { Entry } from "@services/entries/types";

export type EntriesMenuProps = {
  entry?: Entry;
  onClose: () => void;
  onEdit: (entry: Entry) => void;
  onRepeat: (entry: Entry) => void;
  onKeep: (entry: Entry) => void;
  onRemove: (entry: Entry) => void;
};
