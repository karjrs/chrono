// Mirrored in frontend/src/components/category/consts.ts.
// One colour per category, so there are at most as many categories.
// The first four are the logo's arcs, in its order: change them together.
export const COLORS = [
  "plum",
  "amber",
  "coral",
  "sage",
  "lavender",
  "sand",
  "rose",
  "blue",
  "olive",
  "graphite",
] as const;

export const MAX_CATEGORIES = COLORS.length;

export const KINDS = [
  "sleep",
  "work",
  "learning",
  "movement",
  "rest",
  "home",
  "other",
] as const;

export const ICONS = [
  "moon",
  "briefcase",
  "book",
  "activity",
  "leaf",
  "house",
  "music",
  "heart",
  "coffee",
  "car",
  "people",
  "screen",
  "phone",
  "star",
  "sun",
  "pencil",
  "target",
  "clock",
  "gamepad",
  "paw",
  "baby",
  "cart",
  "plane",
  "utensils",
] as const;

// The six the migration inserts.
export const START_CATEGORIES = [
  "sleep",
  "work",
  "growth",
  "sport",
  "recovery",
  "chores",
];
