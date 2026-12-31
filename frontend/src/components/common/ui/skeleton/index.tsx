import { cn } from "@utils/helpers/cn";
import type { SkeletonProps } from "./types";

const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <div
    aria-hidden
    data-slot="skeleton"
    className={cn(
      "animate-pulse rounded-full bg-track motion-reduce:animate-none",
      className,
    )}
    {...props}
  />
);

export { Skeleton };
