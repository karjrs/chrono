// Stars in three groups: the first shows from dawn and dusk on, the second
// from dusk, the third only at night.
export const STARS: [number, number, number][][] = [
  [
    [28, 92, 2.2],
    [302, 66, 1.9],
    [90, 62, 2],
    [318, 30, 2.1],
    [376, 74, 2],
  ],
  [
    [28, 182, 1.7],
    [122, 60, 1.3],
    [368, 220, 1.5],
    [70, 146, 1.4],
    [300, 150, 1.4],
    [250, 61, 1.3],
  ],
  [
    [395, 105, 1],
    [369, 251, 1.4],
    [6, 236, 1],
    [277, 15, 1.2],
    [-10, 38, 0.9],
    [297, 51, 1.1],
    [163, 63, 1],
    [-34, 8, 1],
    [65, 34, 1.1],
    [-35, 217, 0.9],
    [26, 134, 1.4],
    [55, 75, 1.1],
    [17, 210, 1.1],
    [96, 163, 0.9],
    [-21, 82, 1],
    [-38, 176, 1],
    [401, 205, 1],
    [376, 135, 1.4],
    [409, 255, 1.2],
    [427, 112, 1.4],
    [430, 17, 1.1],
    [418, 74, 1],
    [419, 47, 1.1],
    [88, 13, 1],
    [305, 111, 1.2],
    [213, 131, 1],
    [59, 228, 1],
  ],
];

export const CLOUD =
  "M14 30a13 13 0 0 1 1-26 20 20 0 0 1 37-3 15 15 0 0 1 22 9 10.5 10.5 0 0 1 0 20Z";

export const CLOUDS = [
  { transform: "translate(-26 -6) scale(1.02)", opacity: 1 },
  { transform: "translate(320 -10) scale(1.06)", opacity: 1 },
  { transform: "translate(303 52) scale(0.66)", opacity: 0.85 },
  { transform: "translate(22 62) scale(0.52)", opacity: 0.8 },
];

// The valley is an arc around the clock's centre, 133 from it, so the gap to
// the clock (114) is the same all round: change one with the other.
export const HILLS = [
  {
    part: "ridge-far",
    d: "M-55 156C-34 154 -18 150 0 146C34 138 62 128 96 140S150 176 196 170 258 124 298 120 360 134 390 126C410 121 428 118 445 118V520H-55Z",
  },
  {
    part: "ridge-near",
    d: "M-55 198C-34 194 -18 188 0 182C50 170 92 166 130 184S206 206 244 192 322 150 390 160C412 163 430 168 445 172V520H-55Z",
  },
  {
    part: "hill-back",
    d: "M-61 104C23 104 62.31 164.49 87 198.47A133.5 133.5 0 0 0 287.74 216.03C316.51 188.25 359 166 451 166V520H-61Z",
  },
  {
    part: "hill-front",
    d: "M-55 148C37 148 69.52 183.72 102.61 215.67A133 133 0 0 0 265.48 232.79C304.49 208.41 335 196 445 196V520H-55Z",
  },
];

// After the colours' 420 ms fade.
export const BAR_AFTER = 450;
