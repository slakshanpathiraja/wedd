import Image from "next/image";
import { PATCHES } from "@/lib/burn";
import InlineScript from "./InlineScript";

/** Starts once the picture is there: before that there is nothing to reveal. */
const OPEN = `(function () {
  var flowers = document.currentScript.parentElement, picture = flowers.querySelector("img");
  function open() { flowers.setAttribute("data-open", ""); }
  if (picture.complete) open();
  else { picture.addEventListener("load", open); picture.addEventListener("error", open); }
})()`;

interface FlowersProps {
  src: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
}

/** A set of flowers that burns in, patch by patch: a golden edge runs ahead and the colours follow. */
export default function Flowers({ className = "", ...picture }: FlowersProps) {
  const image = <Image {...picture} alt="" loading="eager" fetchPriority="high" className="block w-full h-full" />;
  return (
    <div
      suppressHydrationWarning
      className={`flowers relative ${className}`}
      style={{ aspectRatio: `${picture.width} / ${picture.height}` }}
    >
      <div className="flowers-glow absolute inset-0" style={PATCHES}>
        {image}
      </div>
      <div className="flowers-colour absolute inset-0" style={PATCHES}>
        {image}
      </div>
      <InlineScript code={OPEN} />
    </div>
  );
}
