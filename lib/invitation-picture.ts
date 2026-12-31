import { ARCH, GARLAND, MANDALA, PATTERN, type CardPicture } from "./pictures";
import { LOTUS } from "./lotus";

/**
 * The invitation as a picture to keep. It is drawn here from the artwork and the fonts themselves: a copy of the
 * page's HTML loses its flowers, background and fonts in Safari, and so on every iPhone.
 */
const WIDTH = 390;
const HEIGHT = 750;
const SCALE = 4;
const MIDDLE = WIDTH / 2;

const GOLD = "#B4914F";
const gold = (opacity: number) => `rgb(180 145 79 / ${opacity})`;

/** Playfair's tall "1" (semibold, 1000 units to the em). A canvas can only write its short, old-style one. */
const ONE =
  "M270 -718L271 -74L277 -48L284 -37L294 -30L303 -26L330 -21L345 -21L345 0L286 -3L118 -3L46 0L45 -19L47 -21L58 -21L94 -25L117 -33L124 -38L132 -47L137 -57L142 -76L144 -93L144 -574L139 -600L132 -613L125 -621L112 -628L92 -633L57 -636L33 -636L32 -656L112 -669L169 -682L226 -700z";
const ONE_WIDTH = 379;

interface Style {
  /** The page's font variable. */
  family: "garamond" | "montserrat" | "great-vibes" | "alex-brush";
  size: number;
  weight?: number;
  italic?: boolean;
  color: string;
  /** Between the letters, in pixels. */
  space?: number;
}

const heading = (color: string, space: number, weight = 500, size = 11): Style => ({ family: "montserrat", size, weight, color, space });
const line = (color: string, space: number, weight: number, size: number): Style => ({ family: "garamond", size, weight, color, space });

const NAME = line(GOLD, 2.24, 600, 16);
const SMALL = line("#6B6656", 1.98, 500, 11);
const HANSANI: Style = { family: "great-vibes", size: 70, color: "#2E2C26" };
const AND: Style = { family: "alex-brush", size: 34, italic: true, color: "#8A8064" };

/** The page's own fonts, by name: the web font first, then a stand-in made from a font of the device. */
const namesOf = (family: Style["family"]) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--font-${family}`).trim() || "serif";

function fontOf({ family, size, weight = 400, italic }: Style, names = namesOf(family)): string {
  const rest = family === "montserrat" ? "sans-serif" : family === "garamond" ? "Georgia, serif" : "cursive";
  return `${italic ? "italic " : ""}${weight} ${size}px ${names}, ${rest}`;
}

/** Only the web font is asked for: the stand-ins need Arial or Times, and without those (Android) loading them fails. */
const loadFont = (style: Style) => document.fonts.load(fontOf(style, namesOf(style.family).split(",")[0]), "Aa1");

function open(src: string): Promise<HTMLImageElement> {
  return new Promise((done, failed) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => failed(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

const openPicture = ({ avif, webp }: CardPicture) => (avif ? open(avif.src).catch(() => open(webp.src)) : open(webp.src));

let artwork: Promise<HTMLImageElement[]> | undefined;

/** The flowers and the background. They are kept, but a failed download is tried again the next time. */
export function loadArtwork(): Promise<HTMLImageElement[]> {
  artwork ??= Promise.all([PATTERN, ARCH, MANDALA, GARLAND].map(openPicture)).catch((err) => {
    artwork = undefined;
    throw err;
  });
  return artwork;
}

/** Letters that join or stack, as in Sinhala and Tamil, are never set apart. */
const isPlain = (text: string) => /^[\u0000-\u024f\u2000-\u206f]*$/.test(text);

function widthOf(ctx: CanvasRenderingContext2D, text: string, style: Style): number {
  ctx.font = fontOf(style);
  const space = isPlain(text) ? (style.space ?? 0) : 0;
  return ctx.measureText(text).width + space * ([...text].length - 1);
}

/** Writes from x, letter by letter where they are spaced: Safari's canvas has no letter-spacing. */
function write(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, style: Style) {
  ctx.font = fontOf(style);
  ctx.fillStyle = style.color;
  if (!style.space || !isPlain(text)) {
    ctx.fillText(text, x, y);
    return;
  }
  let before = "";
  for (const [i, letter] of [...text].entries()) {
    const next = before + letter;
    // Where the letter begins in the whole word, so that pairs like "AY" stay close.
    ctx.fillText(letter, x + ctx.measureText(next).width - ctx.measureText(letter).width + i * style.space, y);
    before = next;
  }
}

const center = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, style: Style) =>
  write(ctx, text, x - widthOf(ctx, text, style) / 2, y, style);

/** A name in as few lines as fit, and smaller when a single word is too long. */
function wrap(ctx: CanvasRenderingContext2D, text: string, style: Style, width: number): { lines: string[]; style: Style } {
  const words = text.split(/\s+/);
  const widest = Math.max(...words.map((word) => widthOf(ctx, word, style)));
  const scale = Math.min(1, width / widest);
  const fitted = { ...style, size: style.size * scale, space: (style.space ?? 0) * scale };
  const lines: string[] = [];
  for (const word of words) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && widthOf(ctx, longer, fitted) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return { lines, style: fitted };
}

/** A golden line that fades out on one side, or on both. */
function rule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, stops: [number, number][]) {
  const fade = w > h ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, opacity] of stops) fade.addColorStop(at, gold(opacity));
  ctx.fillStyle = fade;
  ctx.fillRect(x, y, w, h);
}

/** Two lines with an ornament between them. */
function ornament(ctx: CanvasRenderingContext2D, y: number, gap: number, w: number, opacity: number) {
  rule(ctx, MIDDLE - gap - w, y, w, 1, [[0, 0], [1, opacity]]);
  rule(ctx, MIDDLE + gap, y, w, 1, [[0, opacity], [1, 0]]);
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw the picture.");
  ctx.scale(SCALE, SCALE);
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

function paintBackground(ctx: CanvasRenderingContext2D, [pattern, arch, mandala, garland]: HTMLImageElement[]) {
  const paper = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  paper.addColorStop(0, "#FAF8F5");
  paper.addColorStop(0.5, "#FAF6F0");
  paper.addColorStop(1, "#F3EDE2");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const cover = Math.max(WIDTH / pattern.naturalWidth, HEIGHT / pattern.naturalHeight);
  const [w, h] = [pattern.naturalWidth * cover, pattern.naturalHeight * cover];
  ctx.globalAlpha = 0.03;
  ctx.drawImage(pattern, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);

  // The mandala shows on one side only, cut off along a slanted line as on the card.
  const size = 340;
  const half = canvasOf(size, size);
  half.ctx.drawImage(mandala, 0, 0, size, size);
  const [dx, dy] = [(-0.5 * size * 1.366) / 2, (0.866 * size * 1.366) / 2];
  const cut = half.ctx.createLinearGradient(size / 2 - dx, size / 2 - dy, size / 2 + dx, size / 2 + dy);
  cut.addColorStop(0.46, "#000");
  cut.addColorStop(0.54, "#0000");
  half.ctx.globalCompositeOperation = "destination-in";
  half.ctx.fillStyle = cut;
  half.ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.05;
  ctx.drawImage(half.canvas, (WIDTH - size) / 2, (HEIGHT - size) / 2, size, size);
  ctx.globalAlpha = 1;

  ctx.drawImage(arch, 0, 0, WIDTH, (WIDTH * arch.naturalHeight) / arch.naturalWidth);
  const flowers = (WIDTH * garland.naturalHeight) / garland.naturalWidth;
  ctx.drawImage(garland, 0, HEIGHT - flowers, WIDTH, flowers);
}

function paintWords(ctx: CanvasRenderingContext2D, guest: string) {
  const name = wrap(ctx, guest.toUpperCase(), guest === "You" ? { ...NAME, color: "#33312C" } : NAME, 308);
  // Every further line of the name takes half its height above and half below.
  const more = (name.lines.length - 1) * 20;
  ctx.save();
  ctx.translate(0, -more / 2);

  center(ctx, "TOGETHER WITH OUR FAMILIES, WE", MIDDLE, 128.3, heading("#8A8064", 2.4, 600, 10));
  ornament(ctx, 142.8, 11, 40, 0.7);
  ctx.save();
  ctx.translate(MIDDLE, 143.3);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = gold(0.7);
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();

  write(ctx, "Hansani", 19, 215.3, HANSANI);
  write(ctx, "and", 91, 246.3, AND);
  write(ctx, "Lakshan", 115, 292.3, HANSANI);

  ornament(ctx, 328.8, 10, 40, 1);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(MIDDLE, 329.3, 2, 0, Math.PI * 2);
  ctx.fill();

  center(ctx, "WARMLY INVITE", MIDDLE, 355.3, SMALL);
  name.lines.forEach((words, i) => center(ctx, words, MIDDLE, 376 + i * 20, name.style));
  ctx.translate(0, more);
  center(ctx, "TO OUR WEDDING DAY CELEBRATION", MIDDLE, 393, SMALL);

  const dark = heading("#3A362C", 2.42);
  for (const [x, w, words] of [[39.3, 94, "THURSDAY"], [256.7, 94, "AT 09:00 AM"]] as const) {
    rule(ctx, x, 431.3, w, 1, [[0, 0.5], [1, 0.5]]);
    center(ctx, words, x + w / 2, 452.3, dark);
    rule(ctx, x, 464.8, w, 1, [[0, 0.5], [1, 0.5]]);
  }
  for (const x of [144, 245]) rule(ctx, x, 420.5, 1, 56, [[0, 0], [0.5, 0.6], [1, 0]]);
  center(ctx, "MARCH", MIDDLE, 422.8, heading("#3A362C", 3.52));
  ctx.fillStyle = GOLD;
  const one = 36 / 1000;
  for (const x of [MIDDLE - 0.45 - ONE_WIDTH * one, MIDDLE + 0.45]) {
    ctx.save();
    ctx.translate(x, 463.5);
    ctx.scale(one, one);
    ctx.fill(new Path2D(ONE));
    ctx.restore();
  }
  center(ctx, "2027", MIDDLE, 480.5, heading("#3A362C", 3.52));

  center(ctx, "AT", MIDDLE, 513.3, line("#33312C", 3.85, 600, 11));
  center(ctx, "SILVER RAY", MIDDLE, 538.8, line("#3A362C", 7, 600, 20));
  center(ctx, "PINK SAPPHIRE BANQUET HALL", MIDDLE, 561.8, line("#6B6656", 3.64, 500, 14));
  center(ctx, "RATHNAPURA", MIDDLE, 582, line("#8A8064", 3.6, 400, 12));

  ornament(ctx, 602.3, 22, 56, 0.7);
  ctx.save();
  ctx.translate(181, 595);
  ctx.scale(28 / LOTUS.width, 28 / LOTUS.width);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = LOTUS.stroke;
  ctx.lineCap = ctx.lineJoin = "round";
  for (const petal of LOTUS.petals) ctx.stroke(new Path2D(petal));
  ctx.restore();

  const ceremony = line("#3A362C", 2.6, 600, 13);
  const time = heading("#94702F", 1.76, 600);
  const first = widthOf(ctx, "PORUWA CEREMONY", ceremony);
  const start = MIDDLE - (first + 21 + widthOf(ctx, "09:25 AM", time)) / 2;
  write(ctx, "PORUWA CEREMONY", start, 628.5, ceremony);
  rule(ctx, start + first + 10, 617.6, 1, 14, [[0, 0.6], [1, 0.6]]);
  write(ctx, "09:25 AM", start + first + 21, 627.7, time);
  ctx.restore();
}

/** A PNG of the invitation, made out to the guest. It fails rather than leave the flowers or the background out. */
export async function drawInvitation(guest: string): Promise<Blob> {
  const styles = [HANSANI, AND, NAME, SMALL, line("", 0, 400, 12), heading("", 0), heading("", 0, 600)];
  const [images] = await Promise.all([loadArtwork(), ...styles.map(loadFont)]);

  const { canvas, ctx } = canvasOf(WIDTH, HEIGHT);
  paintBackground(ctx, images);
  paintWords(ctx, guest);
  return new Promise((done, failed) => {
    canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error("The picture could not be saved."))), "image/png");
  });
}
