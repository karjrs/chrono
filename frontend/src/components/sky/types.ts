export type SkySceneProps = {
  // sky: the gradient and stars, standing still; land: the glow, clouds and
  // hills, whose top is the big clock's top, scrolling with it.
  part: "sky" | "land";
  // This copy also paints the browser's bar (theme-color) in the sky's top.
  bar?: boolean;
  className?: string;
};
