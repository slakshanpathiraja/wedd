import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { getGuestByCode } from "@/lib/sheet";

/** Where the name goes on assets/preview/card.jpg (1200 × 630), between "Invite" and "To join in celebration". */
const LINE = { left: 120, top: 306, width: 960, height: 76 };

/** The picture of a shared link: /preview, or /preview?ic=CODE with the guest's name on it. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("ic")?.trim();
  const found = code ? await getGuestByCode(code) : undefined;
  const name = formatGuestInvitationName(found?.guest);

  const [card, font] = await Promise.all([
    readFile(join(process.cwd(), "assets/preview/card.jpg")),
    readFile(join(process.cwd(), "assets/preview/marcellus.ttf")),
  ]);
  const line = await nameLine(name, font);
  const picture = await sharp(card)
    .composite([{ input: line, left: LINE.left, top: LINE.top }])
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

async function nameLine(name: string, font: Buffer): Promise<Buffer> {
  // Sinhala and Tamil letters would be drawn wrongly here. Those names are in the link's title only.
  const text = /^[\p{Script=Latin}\p{M}\p{N}\p{P}\s]+$/u.test(name) ? name.toUpperCase() : "YOU";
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
  return Buffer.from(await image.arrayBuffer());
}
