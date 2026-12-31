import type { StaticImageData } from "next/image";
import archAvif from "@/assets/card/arch.avif";
import cornerAvif from "@/assets/card/corner.avif";
import garlandAvif from "@/assets/card/garland.avif";
import mandala from "@/assets/card/mandala.webp";
import patternAvif from "@/assets/card/pattern.avif";
import pattern from "@/assets/card/pattern.webp";
import arch from "@/public/bg4.webp";
import corner from "@/public/footer-corner.webp";
import garland from "@/public/footer.webp";

export interface CardPicture {
  webp: StaticImageData;
  /** Smaller, for the browsers that know it. */
  avif?: StaticImageData;
}

/**
 * The artwork of the card. Imported, so that each file gets an address of its own that a browser keeps for good.
 * The pattern and the mandala are light copies in one colour, made for the 3% and 5% they are shown at.
 */
export const ARCH: CardPicture = { webp: arch, avif: archAvif };
export const GARLAND: CardPicture = { webp: garland, avif: garlandAvif };
export const CORNER: CardPicture = { webp: corner, avif: cornerAvif };
export const PATTERN: CardPicture = { webp: pattern, avif: patternAvif };
export const MANDALA: CardPicture = { webp: mandala };
