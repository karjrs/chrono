// Past this share of the width, or this fast (px/ms), the next day comes.
export const TAPE_SHARE = 0.28;
export const TAPE_SPEED = 0.6;
export const TAPE_START = 8;
export const TAPE_SLIDE = 260;
export const TAPE_EASE = "cubic-bezier(.22,.8,.3,1)";

// Up or down on the clock face (within this radius of its centre) changes
// the range: past this pull, or this far this fast.
export const RANGE_RADIUS = 122;
export const RANGE_PULL = 48;
export const RANGE_FLICK = 24;
export const RANGE_FLICK_MS = 250;
// The clock follows the finger this far, less where there is no next range.
export const RANGE_GIVE = 20;
export const RANGE_GIVE_END = 6;
export const RANGE_BACK = 260;
