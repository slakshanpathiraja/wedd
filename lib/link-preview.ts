import type { Metadata } from "next";
// Only the names and the flowers. Imported, so another picture gets another address: apps keep a picture by its address.
import card from "@/assets/preview/card.jpg";

const COUPLE = "Hansani & Lakshan";

/** What WhatsApp, Messenger and others show under a shared link. With a guest's name, it is made out to them. */
export function linkPreview(name?: string): Metadata {
  const title = name ? `${name}, you're invited! ${COUPLE}'s wedding` : `${COUPLE} · Wedding Invitation`;
  const description = "We warmly invite you to celebrate our wedding day with us. Tap to open your invitation.";
  const images = [{ url: card.src, width: card.width, height: card.height, type: "image/jpeg", alt: title }];
  return {
    openGraph: { type: "website", siteName: "Hansani and Lakshan", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
