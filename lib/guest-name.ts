import { GuestRsvp } from "./types";

/**
 * Formats the invitee name from the guest record:
 * - "mr. kamal perera" -> "Mr. Kamal Perera"
 * - "mrs and mr perera" -> "Mr. & Mrs. Perera"
 * - "perera family" / "Family: Perera" -> "The Perera Family"
 * - Fallback -> "You"
 */
export function formatGuestInvitationName(guest?: GuestRsvp | null): string {
  if (!guest) return "You";

  const rawName = (guest.name || "").trim();
  const rawInitial = (guest.initial || "").trim();

  if (!rawName && !rawInitial) return "You";

  let combined = "";

  if (rawInitial && rawName) {
    const normName = rawName.toLowerCase();
    const normInit = rawInitial.toLowerCase().replace(/\./g, "").trim();
    if (normName.startsWith(normInit) || normName.startsWith(rawInitial.toLowerCase())) {
      combined = rawName;
    } else if (normInit === "family") {
      combined = normName.includes("family") ? rawName : `The ${rawName} Family`;
    } else {
      const cleanInit = /^(mr|mrs|ms|dr)$/i.test(normInit) ? `${rawInitial.replace(/\./g, "")}.` : rawInitial;
      combined = `${cleanInit} ${rawName}`;
    }
  } else {
    combined = rawName || rawInitial;
  }

  let formatted = combined.trim();

  // Normalize family formats
  if (/^family[:\s]+/i.test(formatted)) {
    const familyName = formatted.replace(/^family[:\s]+/i, "").trim();
    formatted = `The ${familyName} Family`;
  } else if (/^[a-zA-Z\s]+family$/i.test(formatted) && !/^the\s+/i.test(formatted)) {
    formatted = `The ${formatted}`;
  }

  // Normalize common honorifics
  formatted = formatted
    .replace(/^mrs?\s+and\s+mrs?\s+/i, "Mr. & Mrs. ")
    .replace(/^mr\s*&\s*mrs\s+/i, "Mr. & Mrs. ")
    .replace(/^mr\.?\s*&\s*mrs\.?\s+/i, "Mr. & Mrs. ")
    .replace(/^mr\.\s*/i, "Mr. ")
    .replace(/^mr\s+/i, "Mr. ")
    .replace(/^mrs\.\s*/i, "Mrs. ")
    .replace(/^mrs\s+/i, "Mrs. ")
    .replace(/^ms\.\s*/i, "Ms. ")
    .replace(/^ms\s+/i, "Ms. ")
    .replace(/^dr\.\s*/i, "Dr. ")
    .replace(/^dr\s+/i, "Dr. ");

  // Title case words
  const result = formatted
    .split(/\s+/)
    .map((w) => {
      const lower = w.toLowerCase();
      if (lower === "&" || lower === "and") return "&";
      if (/^mr\.?$/i.test(w)) return "Mr.";
      if (/^mrs\.?$/i.test(w)) return "Mrs.";
      if (/^ms\.?$/i.test(w)) return "Ms.";
      if (/^dr\.?$/i.test(w)) return "Dr.";
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");

  return result || "You";
}
