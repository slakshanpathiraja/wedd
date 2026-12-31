import { cache } from "react";
import { mobileKey } from "./mobile";
import { GuestRsvp, LookupProblem } from "./types";

const DEMO_GUEST: GuestRsvp = {
  phoneNumber: "768684275",
  initial: "Mr",
  name: "Lakshan Pathiraja",
  rsvp: "",
  countInvite: 1,
  countConform: 0,
  comment: "",
  wish: "",
  inviteCode: "4545gf",
};

/** Whether this is the guest of a code or mobile number. */
function isGuest(guest: GuestRsvp, codeOrMobile: string): boolean {
  const mobile = mobileKey(codeOrMobile);
  return (
    guest.inviteCode.toLowerCase() === codeOrMobile.trim().toLowerCase() ||
    (mobile !== "" && mobileKey(guest.phoneNumber) === mobile)
  );
}

/**
 * Finds a guest by the code in their link, or by their mobile number (google-sheet-script.js looks at both).
 * One request to the sheet per page view, though the page and its link preview both ask.
 */
export const findGuest = cache(async (codeOrMobile: string): Promise<{ guest?: GuestRsvp; problem?: LookupProblem }> => {
  const trimmed = (codeOrMobile || "").trim();
  if (!trimmed) return { problem: "missing" };

  const scriptUrl = process.env.GOOGLE_SHEET_APP_SCRIPT_URL?.trim();

  if (scriptUrl && !scriptUrl.includes("docs.google.com/spreadsheets")) {
    try {
      const targetUrl = new URL(scriptUrl);
      targetUrl.searchParams.set("action", "get");
      targetUrl.searchParams.set("ic", trimmed);

      const ask = () =>
        fetch(targetUrl.toString(), {
          method: "GET",
          headers: { "Accept": "application/json" },
          cache: "no-store",
          redirect: "follow",
          // Also keeps React from handing the first, failed answer to the second try.
          signal: AbortSignal.timeout(10_000),
        });
      // Google sometimes fails once and answers the next time.
      let response = await ask().catch(() => undefined);
      if (!response?.ok) response = await ask();
      if (!response.ok) throw new Error(`Google Sheets returned status ${response.status}.`);

      const result = await response.json();
      if (result.success && result.data) return { guest: result.data };
      if (result.reason === "many") return { problem: "many" };
      if (/no invitation found/i.test(result.error || "")) return { problem: "missing" };
      throw new Error(result.error || "Google Sheets gave no guest.");
    } catch (err: unknown) {
      console.error("Error fetching guest:", err);
      return { problem: "down" };
    }
  }

  // Fallback demo data if script URL is not set
  return isGuest(DEMO_GUEST, trimmed) ? { guest: { ...DEMO_GUEST } } : { problem: "missing" };
});

export async function getAllWishes(currentIc?: string): Promise<Array<{ name: string; initial?: string; wish: string }>> {
  const scriptUrl = process.env.GOOGLE_SHEET_APP_SCRIPT_URL?.trim();
  let sheetWishes: Array<{ name: string; initial?: string; wish: string }> = [];

  if (scriptUrl && !scriptUrl.includes("docs.google.com/spreadsheets")) {
    try {
      const targetUrl = new URL(scriptUrl);
      targetUrl.searchParams.set("action", "wishes");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      console.log(`[Wishes API] Requesting wishes from Google Sheet: ${targetUrl.toString()}`);

      const response = await fetch(targetUrl.toString(), {
        method: "GET",
        headers: { "Accept": "application/json" },
        cache: "no-store",
        redirect: "follow",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const result = await response.json();
        console.log(`[Wishes API] Google Sheet response (status ${response.status}):`, JSON.stringify(result, null, 2));

        if (result.success && Array.isArray(result.data)) {
          sheetWishes = result.data.filter(
            (w: { wish?: string }) => typeof w.wish === "string" && w.wish.trim().length > 0
          );
          console.log(`[Wishes API] Loaded ${sheetWishes.length} valid non-empty wishes from Google Sheet.`);
        } else {
          console.warn(`[Wishes API] Google Sheet returned error or non-array data:`, result);
        }
      } else {
        console.error(`[Wishes API] Google Sheet request failed with HTTP ${response.status} ${response.statusText}`);
      }
    } catch (err) {
      console.warn("Could not fetch all wishes from Google Sheet script:", err);
    }
  }

  // Also read locally cached wishes (e.g. newly submitted ones)
  const { getLocalWishes, saveLocalWish } = await import("./wishes-store");

  // If a current guest invite code is provided, check if that guest has a wish
  if (currentIc && currentIc.trim()) {
    try {
      const guestRes = await findGuest(currentIc.trim());
      if (guestRes.guest?.wish && guestRes.guest.wish.trim()) {
        saveLocalWish({
          name: guestRes.guest.name || "Guest",
          initial: guestRes.guest.initial || "",
          wish: guestRes.guest.wish.trim(),
        });
      }
    } catch (err) {
      console.error("Error checking current guest wish:", err);
    }
  }

  // Refresh local wishes after any check
  const updatedLocal = getLocalWishes();

  // Combine and deduplicate
  const combined = [...sheetWishes];
  for (const local of updatedLocal) {
    const isDuplicate = combined.some(
      (s) =>
        s.name.trim().toLowerCase() === local.name.trim().toLowerCase() &&
        s.wish.trim().toLowerCase() === local.wish.trim().toLowerCase()
    );
    if (!isDuplicate && local.wish && local.wish.trim().length > 0) {
      combined.push({
        name: local.name,
        initial: local.initial,
        wish: local.wish,
      });
    }
  }

  // Strictly filter: empty wishes must not be shown
  const finalWishes = combined.filter((w) => typeof w.wish === "string" && w.wish.trim().length > 0);
  console.log(`[Wishes API] Final public wishes count: ${finalWishes.length}`);
  return finalWishes;
}

