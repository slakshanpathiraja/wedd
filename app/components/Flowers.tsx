import { PATCHES } from "@/lib/burn";
import type { CardPicture } from "@/lib/pictures";
import InlineScript from "./InlineScript";
import Picture from "./Picture";

/**
 * Lets all the flowers burn in together, once their pictures are there and ready to be painted.
 * A set that is much later than the others is not waited for. Its promise gives the moment they started.
 */
const START = `(function () {
  var sets = [].slice.call(document.querySelectorAll(".flowers"));
  var ready = sets.map(function (set) {
    return Promise.all([].map.call(set.querySelectorAll("img"), function (picture) {
      return new Promise(function (done) {
        function paint() { picture.decode ? picture.decode().then(done, done) : done(); }
        if (picture.complete) paint();
        else { picture.addEventListener("load", paint); picture.addEventListener("error", done); }
      });
    }));
  });
  // Those of other screen sizes are there at once: they have nothing to download.
  var seen = ready.filter(function (_, i) { return sets[i].offsetWidth; });
  var late = Promise.race(seen).then(function () { return new Promise(function (done) { setTimeout(done, 2500); }); });
  var start = Promise.race([Promise.all(seen), late]);
  window.flowersStarted = start.then(function () { return performance.now(); });
  sets.forEach(function (set, i) {
    Promise.all([ready[i], start]).then(function () { set.setAttribute("data-open", ""); });
  });
})()`;

declare global {
  interface Window {
    flowersStarted?: Promise<number>;
  }
}

/** After the last set of flowers on the page. */
export function StartFlowers() {
  return <InlineScript code={START} />;
}

interface FlowersProps {
  picture: CardPicture;
  media?: string;
  className?: string;
}

/** A set of flowers that burns in, patch by patch: a golden edge runs ahead and the colours follow. */
export default function Flowers({ picture, media, className = "" }: FlowersProps) {
  const image = <Picture picture={picture} media={media} first className="block w-full h-full" />;
  return (
    <div
      suppressHydrationWarning
      className={`flowers relative ${className}`}
      style={{ aspectRatio: `${picture.webp.width} / ${picture.webp.height}` }}
    >
      <div className="flowers-glow absolute inset-0" style={PATCHES}>
        {image}
      </div>
      <div className="flowers-colour absolute inset-0" style={PATCHES}>
        {image}
      </div>
    </div>
  );
}
