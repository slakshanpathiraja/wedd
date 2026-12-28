import { createHash } from "node:crypto";
import type { Metadata } from "next";

const COUPLE = "Hansani & Lakshan";
const DETAILS = "Thursday, 11 March 2027 at 9.25 a.m. · Silver Ray, Pink Sapphire Banquet Hall, Rathnapura";

/** What WhatsApp, Messenger and others show under a shared link. With a guest, it is made out to them. */
export function linkPreview(guest?: { code: string; name: string }): Metadata {
  const title = guest ? `${guest.name}, you're invited! ${COUPLE}'s wedding` : `${COUPLE} · Wedding Invitation`;
  const description = `${DETAILS}. Open to see your invitation and reply.`;
  // Apps keep a picture by its address: another name in the sheet has to give another address.
  const version = guest && createHash("sha256").update(guest.name).digest("hex").slice(0, 8);
  const url = guest ? `/preview?${new URLSearchParams({ ic: guest.code, v: version! })}` : "/preview";
  const images = [{ url, width: 1200, height: 630, type: "image/jpeg", alt: title }];
  return {
    openGraph: { type: "website", siteName: "Hansani and Lakshan", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
    // A guest's own link has their name in it.
    ...(guest ? { robots: { index: false } } : {}),
  };
}
