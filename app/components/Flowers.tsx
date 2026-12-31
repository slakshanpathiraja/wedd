import { START_FLOWERS } from "@/lib/flowers-script";
import type { CardPicture } from "@/lib/pictures";
import InlineScript from "./InlineScript";
import Picture from "./Picture";

declare global {
  interface Window {
    /** Settles when the flowers have come far enough for the names to begin. */
    flowersIn?: Promise<void>;
  }
}

/** After the last set of flowers on the page. */
export function StartFlowers() {
  return <InlineScript code={START_FLOWERS} />;
}

interface FlowersProps {
  picture: CardPicture;
  media?: string;
  className?: string;
}

/** A set of flowers that burns in (see lib/flowers-script.ts): in steps first, then the picture itself. */
export default function Flowers({ picture, media, className = "" }: FlowersProps) {
  return (
    <div
      suppressHydrationWarning
      className={`flowers relative ${className}`}
      style={{ aspectRatio: `${picture.webp.width} / ${picture.webp.height}` }}
    >
      {/* Filled by the script, not by React. */}
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} className="flowers-steps absolute inset-0" />
      <Picture picture={picture} media={media} first className="relative block w-full h-full" />
    </div>
  );
}
