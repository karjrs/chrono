import { cn } from "@utils/helpers/cn";
import type { ClockHourDotProps } from "./types";

const glow = (color: string) =>
  `radial-gradient(circle, var(${color}) 40%, color-mix(in srgb, var(${color}) 40%, transparent) 54%, transparent 71%)`;

export const ClockHourDot = ({
  night,
  className,
  style,
  ref,
}: ClockHourDotProps) => (
  <span
    ref={ref}
    aria-hidden
    style={style}
    className={cn("pointer-events-none absolute block size-8", className)}
  >
    {(
      [
        [
          !night,
          "--sun-glow",
          "radial-gradient(circle at 36% 30%, var(--sun-lit) 0%, var(--sun) 38%, var(--sun-deep) 74%, var(--sun-edge) 100%)",
        ],
        [
          night,
          "--moon-glow",
          "radial-gradient(circle at 36% 30%, var(--moon-lit) 0%, var(--moon) 78%)",
        ],
      ] as const
    ).map(([on, halo, body]) => (
      <span
        key={halo}
        className={cn(
          "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
          !on && "opacity-0",
        )}
      >
        <span
          style={{ background: glow(halo) }}
          className="absolute inset-0.75 animate-glow rounded-full motion-reduce:animate-none"
        />
        <span
          style={{ background: body }}
          className="absolute inset-2.25 rounded-full"
        />
      </span>
    ))}
    <span
      style={{
        background:
          "radial-gradient(circle at 38% 33%, rgb(255 255 255 / 0.5) 0%, rgb(255 255 255 / 0.22) 24%, transparent 52%)",
      }}
      className="absolute inset-2.25 animate-shine rounded-full motion-reduce:animate-none"
    />
  </span>
);
