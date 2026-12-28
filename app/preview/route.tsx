import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { getGuestByCode } from "@/lib/sheet";

/** Where the name goes on assets/preview/card.jpg (1200 × 630), between "Are delighted to invite" and "To our wedding day celebration". */
const LINE = { left: 120, top: 306, width: 960, height: 76 };

/** The picture of a shared link: /preview, or /preview?ic=CODE with the guest's name on it. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("ic")?.trim();
  const found = code ? await getGuestByCode(code) : undefined;
  const name = formatGuestInvitationName(found?.guest);

  const card = await readFile(join(process.cwd(), "assets/preview/card.jpg"));
  const line = (await localNameLine(name)) ?? (await nameLine(name));
  const picture = await sharp(card)
    .composite([line])
    // WhatsApp leaves out large pictures: a JPEG stays well under its limit.
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(picture), {
    headers: {
      "Content-Type": "image/jpeg",
      // Not kept when the sheet didn't answer, so the name is there the next time.
      "Cache-Control": code && !found?.guest ? "no-store" : "public, max-age=86400, s-maxage=86400",
    },
  });
}

/** Sinhala and Tamil names: these letters join, which only the picture library's own text can do. */
async function localNameLine(name: string) {
  const script = /\p{Script=Sinhala}/u.test(name) ? "sinhala" : /\p{Script=Tamil}/u.test(name) ? "tamil" : undefined;
  if (!script) return undefined;
  // Without it a Mac only finds installed fonts.
  process.env.PANGOCAIRO_BACKEND ??= "fontconfig";
  const words = name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const draw = (size: number) =>
    sharp({
      text: {
        text: `<span foreground="#94702f" weight="600">${words}</span>`,
        font: `${script === "sinhala" ? "Noto Serif Sinhala" : "Noto Serif Tamil"}, Marcellus ${size}`,
        fontfile: join(process.cwd(), `assets/preview/${script}.ttf`),
        rgba: true,
        dpi: 72,
      },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
  try {
    // The engine knows a font file once it was used: this one is for the "Mr." before the name.
    await sharp({ text: { text: "a", font: "Marcellus", fontfile: join(process.cwd(), "assets/preview/marcellus.ttf") } }).png().toBuffer();
    let line = await draw(50);
    const scale = Math.min(LINE.width / line.info.width, LINE.height / line.info.height);
    if (scale < 1) line = await draw(Math.max(16, Math.floor(50 * scale)));
    return {
      input: line.data,
      left: Math.round(LINE.left + (LINE.width - line.info.width) / 2),
      top: Math.round(LINE.top + (LINE.height - line.info.height) / 2),
    };
  } catch (error) {
    console.error("Could not draw the name on the preview picture:", error);
    return undefined;
  }
}

async function nameLine(name: string) {
  const font = await readFile(join(process.cwd(), "assets/preview/marcellus.ttf"));
  const text = /^[\p{Script=Latin}\p{M}\p{N}\p{P}\s+]+$/u.test(name) ? name.toUpperCase() : "YOU";
  const fontSize = Math.max(22, Math.min(60, Math.floor(LINE.width / (text.length * 0.68))));
  const image = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          lineHeight: 1.1,
          fontFamily: "Marcellus",
          fontSize,
          letterSpacing: "0.05em",
          color: "#94702f",
        }}
      >
        {text}
      </div>
    ),
    { width: LINE.width, height: LINE.height, fonts: [{ name: "Marcellus", data: font, style: "normal", weight: 400 }] },
  );
  return { input: Buffer.from(await image.arrayBuffer()), left: LINE.left, top: LINE.top };
}
