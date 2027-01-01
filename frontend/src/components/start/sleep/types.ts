export type StartSleepNight = { from: number; to: number; auto: boolean };

export type StartSleepProps = {
  today: string;
  // Without a night: "skip this step".
  onDone: (night?: StartSleepNight) => void;
};
