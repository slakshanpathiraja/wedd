"use client";

import { useEffect, useState } from "react";

/** Side by side: whole roses, gerberas, carnations, two buds and a leaf, cut out of the flowers on the card. */
const SPRITE = "/falling-flowers.webp";
const KINDS = 16;

interface Flower {
  kind: number;
  left: number;
  size: number;
  style: React.CSSProperties;
}

/** Shown once per visit, not again when coming back from the wishes. */
let shown = false;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function scatter(late: number): { flowers: Flower[]; seconds: number } {
  const width = window.innerWidth;
  // Under the arch on a wide screen, across the whole of a phone.
  const area = Math.min(width, 900);
  const count = width < 449 ? 44 : 70;
  let seconds = 0;
  const flowers = Array.from({ length: count }, (_, i) => {
    // From when the names have risen to their place, one after the other.
    const wait = Math.max(0, 3.3 - late) + (9 * (i + Math.random())) / count;
    const fall = between(8, 13);
    seconds = Math.max(seconds, wait + fall);
    return {
      // Steps of 7 go through all the kinds without neighbours falling together.
      kind: (i * 7 + Math.floor(between(0, 2))) % KINDS,
      left: (width - area) / 2 + between(0.03, 0.97) * area,
      size: between(17, 31),
      style: {
        "--wait": `${wait}s`,
        "--fall": `${fall}s`,
        "--from": `${between(-6, 7)}dvh`,
        "--sway": `${between(14, 42) * (Math.random() < 0.5 ? -1 : 1)}px`,
        "--sway-time": `${between(2.4, 4)}s`,
        "--turn": `${between(180, 620) * (Math.random() < 0.5 ? -1 : 1)}deg`,
      } as React.CSSProperties,
    };
  });
  return { flowers, seconds };
}

/** Small flowers that drop from the arch as the card opens (`falling`) for the first time, as if it had been shaken. */
export default function FallingFlowers({ falling }: { falling: boolean }) {
  const [flowers, setFlowers] = useState<Flower[]>([]);

  useEffect(() => {
    if (!falling || shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const since = performance.now();
    const picture = new window.Image();
    picture.onload = () => {
      shown = true;
      const shower = scatter((performance.now() - since) / 1000);
      setFlowers(shower.flowers);
      timer = setTimeout(() => setFlowers([]), (shower.seconds + 0.3) * 1000);
    };
    picture.src = SPRITE;
    return () => {
      picture.onload = null;
      clearTimeout(timer);
    };
  }, [falling]);

  if (!flowers.length) return null;
  return (
    <div aria-hidden="true" className="fixed inset-0 z-20 overflow-hidden pointer-events-none select-none print:hidden">
      {flowers.map((flower, i) => (
        <span key={i} className="falling-flower" style={{ ...flower.style, left: flower.left, width: flower.size, height: flower.size }}>
          <span>
            <span
              style={{
                backgroundImage: `url(${SPRITE})`,
                backgroundSize: `${KINDS * 100}% 100%`,
                backgroundPosition: `${(flower.kind / (KINDS - 1)) * 100}% 0`,
              }}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
