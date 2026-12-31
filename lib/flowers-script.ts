import { SPOTS } from "./burn";

/**
 * Lets all the flowers burn in together, patch by patch: a golden edge runs ahead and the colours follow.
 * It runs before React starts, as soon as the pictures are there and someone can see the page. A set that is much
 * later than the others is not waited for.
 *
 * Each step of it is drawn beforehand, on a canvas of its own, and the steps then fade in one over the other. Fading
 * is all the browser has to do while it plays, so it also runs on a slow phone, and while React is starting. (CSS
 * masks that grow have to be painted again for every frame: on phones the flowers were simply there.)
 */
export const START_FLOWERS = `(function () {
  var SPOTS = ${JSON.stringify(SPOTS)};
  // Each step comes this long after the one before (see .flowers in globals.css for how it comes and goes).
  var STEPS = 14, EVERY = 165;
  // How far the golden edge runs ahead of the colours.
  var AHEAD = 0.1;
  // How long they have been burning in when the names begin.
  var NAMES = 1900;

  var namesMayBegin;
  window.flowersIn = new Promise(function (done) { namesMayBegin = done; });

  function layer(width, height) {
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext("2d");
  }
  function grown(at, from, to) { return Math.max(0, Math.min(1, (at - from) / (to - from))); }

  var patch = layer(128, 128);
  var soft = patch.createRadialGradient(64, 64, 0, 64, 64, 64);
  soft.addColorStop(0.62, "#000");
  soft.addColorStop(1, "transparent");
  patch.fillStyle = soft;
  patch.fillRect(0, 0, 128, 128);

  function frames(count, each, then) {
    var i = 0;
    requestAnimationFrame(function next() {
      if (i === count) return then();
      each(i++);
      requestAnimationFrame(next);
    });
  }

  function burnIn(set) {
    var picture = set.querySelector("img"), steps = set.querySelector(".flowers-steps");
    var sharp = Math.min(window.devicePixelRatio || 1, 2);
    var width = Math.round(Math.min(set.offsetWidth * sharp, picture.naturalWidth));
    var height = Math.round(width * set.offsetHeight / set.offsetWidth);

    var colours = layer(width, height);
    colours.drawImage(picture, 0, 0, width, height);
    var gold = layer(width, height);
    gold.drawImage(colours.canvas, 0, 0);
    gold.globalCompositeOperation = "color";
    gold.fillStyle = "#d9982c";
    gold.fillRect(0, 0, width, height);
    gold.globalCompositeOperation = "destination-in";
    gold.drawImage(colours.canvas, 0, 0);

    var mask = layer(Math.ceil(width / 4), Math.ceil(height / 4)), part = layer(width, height);
    function spreadMask(burned) {
      var w = mask.canvas.width, h = mask.canvas.height;
      mask.clearRect(0, 0, w, h);
      SPOTS.forEach(function (spot) {
        var spread = grown(burned, spot[3], spot[3] + 0.47);
        var rx = spot[2] * 0.019 * spread * w, ry = spot[2] * 0.042 * spread * h;
        if (spread) mask.drawImage(patch.canvas, spot[0] / 100 * w - rx, spot[1] / 100 * h - ry, rx * 2, ry * 2);
      });
    }
    function put(on, how, what) {
      on.globalCompositeOperation = how;
      on.drawImage(what.canvas, 0, 0, width, height);
    }

    frames(STEPS, function (i) {
      var step = layer(width, height), burned = (i + 1) / STEPS;
      // Gold where the colours have not come yet, and never under them: soft edges would grow hard.
      spreadMask(burned + AHEAD);
      put(step, "copy", mask);
      put(step, "source-in", gold);
      spreadMask(burned);
      put(step, "destination-out", mask);
      put(part, "copy", mask);
      put(part, "source-in", colours);
      put(step, "lighter", part);
      step.canvas.style.animationDelay = i * EVERY + "ms";
      steps.appendChild(step.canvas);
    }, function () {
      // The picture itself is the last step.
      set.style.setProperty("--last-step", STEPS * EVERY + "ms");
      show(set);
      setTimeout(namesMayBegin, NAMES);
    });
  }
  function show(set) {
    var steps = set.querySelector(".flowers-steps");
    // The last step goes after the picture has come.
    (steps.lastChild || set.querySelector("img")).addEventListener("animationend", function () {
      set.setAttribute("data-done", "");
      steps.textContent = "";
    });
    set.setAttribute("data-open", "");
  }

  var sets = [].slice.call(document.querySelectorAll(".flowers"));
  var ready = sets.map(function (set) {
    var picture = set.querySelector("img");
    return new Promise(function (done) {
      function decode() { picture.decode ? picture.decode().then(done, done) : done(); }
      if (picture.complete) decode();
      else { picture.addEventListener("load", decode); picture.addEventListener("error", done); }
    });
  });
  // Those of other screen sizes are there at once: they have nothing to download.
  var seen = ready.filter(function (_, i) { return sets[i].offsetWidth; });
  var late = Promise.race(seen).then(function () { return new Promise(function (done) { setTimeout(done, 2500); }); });
  // Phones may load a page before showing it, and then there are no frames. Some keep it blank for a moment longer.
  var visible = new Promise(requestAnimationFrame).then(function () {
    return new Promise(function (done) {
      setTimeout(done, 1500);
      (function look() {
        if (performance.getEntriesByName("first-contentful-paint").length) done();
        else requestAnimationFrame(look);
      })();
    });
  });
  var start = Promise.all([visible, Promise.race([Promise.all(seen), late])]);
  sets.forEach(function (set, i) {
    Promise.all([ready[i], start]).then(function () {
      if (!set.offsetWidth) return show(set);
      try { burnIn(set); } catch (_) { show(set); }
    });
  });
  // Whatever happens to the flowers, the names do not wait for long.
  start.then(function () { setTimeout(namesMayBegin, NAMES + 1500); });

  // Browsers without @property cannot count from 0 to 1 themselves: the names and the words get the steps.
  if (!window.CSSPropertyRule) {
    for (var steps = "", i = 0; i <= 40; i++) steps += i * 2.5 + "%{--burn:" + i / 40 + "}";
    document.head.appendChild(document.createElement("style")).textContent = "@keyframes burn{" + steps + "}";
  }
})()`;
