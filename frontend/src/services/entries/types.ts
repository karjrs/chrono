export type Entry = {
  id: string;
  activity: string;
  category: string;
  startedAt: string;
  endedAt: string | null;
};

export type EntryInput = Omit<Entry, "id">;
