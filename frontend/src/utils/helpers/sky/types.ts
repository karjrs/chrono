export type SkyPhase = "dawn" | "day" | "dusk" | "night" | "calm";

// Two phases and the share of the second one, in percent.
export type SkyNow = [SkyPhase, SkyPhase, number];
