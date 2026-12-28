"use client";

import { useEffect, useState } from "react";

/** Side by side: flowers from the arch and the footer, frangipani, jasmine, rose petals, a leaf and a bud. */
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

function scatter(): { flowers: Flower[]; seconds: number } {
  const width = window.innerWidth;
  // Under the arch on a wide screen, across the whole of a phone.
  const area = Math.min(width, 900);
  const count = width < 449 ? 44 : 70;
  let seconds = 0;
  const flowers = Array.from({ length: count }, (_, i) => {
    // From when the names have risen to their place, one after the other.
    const wait = 3.3 + (9 * (i + Math.random())) / count;
    const fall = between(8, 13);
    seconds = Math.max(seconds, wait + fall);
    return {
      // Steps of 7 go through all the kinds without neighbours falling together.
      kind: (i * 7 + Math.floor(between(0, 2))) % KINDS,
      left: (width - area) / 2 + between(0.03, 0.97) * area,
      size: between(12, 25),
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

/** Small flowers that drop from the arch when the card first opens, as if it had been shaken. */
export default function FallingFlowers() {
  const [flowers, setFlowers] = useState<Flower[]>([]);

  useEffect(() => {
    if (shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const picture = new window.Image();
    picture.onload = () => {
      shown = true;
      const shower = scatter();
      setFlowers(shower.flowers);
      timer = setTimeout(() => setFlowers([]), (shower.seconds + 0.3) * 1000);
    };
    picture.src = SPRITE;
    return () => {
      picture.onload = null;
      clearTimeout(timer);
    };
  }, []);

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
