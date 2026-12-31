import { PATCHES } from "@/lib/burn";
import type { CardPicture } from "@/lib/pictures";
import InlineScript from "./InlineScript";
import Picture from "./Picture";

/**
 * Lets all the flowers burn in together, once their pictures are there and ready to be painted.
 * A set that is much later than the others is not waited for. Its promise gives the moment they started.
 * Phones may load a page before showing it: the flowers wait until someone can see them.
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
  var shown = new Promise(function (done) {
    function look() { if (document.visibilityState === "visible") done(); }
    document.addEventListener("visibilitychange", look);
    look();
  });
  var start = Promise.all([shown, Promise.race([Promise.all(seen), late])]);
  // Browsers without @property cannot count from 0 to 1 themselves: they get the steps.
  if (!window.CSSPropertyRule) {
    for (var steps = "", i = 0; i <= 40; i++) steps += i * 2.5 + "%{--burn:" + i / 40 + "}";
    document.head.appendChild(document.createElement("style")).textContent = "@keyframes burn{" + steps + "}";
  }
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
