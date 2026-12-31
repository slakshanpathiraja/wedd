import type { CSSProperties } from "react";

/** Where it catches first and last: across %, down %, how far it spreads, and when it starts (0 to 1). */
export const SPOTS: [number, number, number, number][] = [
  [22, 40, 15, 0],
  [71, 28, 14, 0.06],
  [47, 72, 13, 0.12],
  [90, 58, 14, 0.18],
  [6, 74, 13, 0.24],
  [58, 12, 13, 0.27],
  [35, 14, 14, 0.33],
  [82, 88, 14, 0.37],
  [26, 88, 13, 0.42],
  [10, 14, 14, 0.46],
  [62, 62, 13, 0.5],
  [94, 12, 14, 0.53],
];

const grown = (from: number, to: number) => `clamp(0, (var(--burn) - ${from}) / ${(to - from).toFixed(2)}, 1)`;

const mask = (image: string): CSSProperties => ({ maskImage: image, WebkitMaskImage: image });

/** Shows an element in patches that grow into each other while --burn goes from 0 to 1 (see globals.css). */
export const PATCHES = mask(
  [
    ...SPOTS.map(([x, y, size, from]) => {
      const spread = grown(from, from + 0.47);
      return `radial-gradient(ellipse calc(${size * 1.9}% * ${spread}) calc(${size * 4.2}% * ${spread}) at ${x}% ${y}%, #000 62%, transparent)`;
    }),
    // Fills whatever the patches left open.
    `linear-gradient(rgb(0 0 0 / ${grown(0.8, 1)}) 0 0)`,
  ].join(", "),
);

/** Shows an element from left to right, as if it was being written. */
export const PEN = mask("linear-gradient(100deg, #000 calc(var(--burn) * 125% - 22%), transparent calc(var(--burn) * 125%))");
