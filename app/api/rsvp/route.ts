import { NextRequest, NextResponse } from "next/server";
import { ApiResponse, GuestRsvp, LookupProblem, UpdateRsvpPayload } from "@/lib/types";
import { findGuest } from "@/lib/sheet";

/** The demo guest's reply, kept while the sheet's address is not configured. */
let demoReply: GuestRsvp | undefined;

const PROBLEMS: Record<LookupProblem, { error: string; status: number }> = {
  missing: {
    error: "We could not find an invitation for this mobile number. Please check it, or open the link we sent you.",
    status: 404,
  },
  many: {
    error: "This mobile number is on more than one invitation. Please open the link we sent you.",
    status: 409,
  },
  down: { error: "We could not check just now. Please try again in a moment.", status: 502 },
};

/** The guest of a code (?ic=) or of a mobile number (?mobile=). */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const asked = (params.get("ic") || params.get("mobile") || "").trim();
  const { guest, problem = "missing" } = await findGuest(asked);

  if (!guest) {
    const { error, status } = PROBLEMS[problem];
    return NextResponse.json<ApiResponse>({ success: false, error, reason: problem }, { status });
  }
  const demo = !process.env.GOOGLE_SHEET_APP_SCRIPT_URL?.trim();
  return NextResponse.json<ApiResponse<GuestRsvp>>({ success: true, data: (demo && demoReply) || guest });
}

export async function POST(request: NextRequest) {
  try {
    const body: UpdateRsvpPayload = await request.json();
    const { inviteCode, rsvp, countConform, comment, wish, phoneNumber } = body;

    if (!inviteCode) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Please open your invitation again to reply." },
        { status: 400 }
      );
    }

    // Lock check: Once RSVP is recorded, disallow any modifications from any device/browser
    const existing = await findGuest(inviteCode);
    if (existing.guest?.rsvp && existing.guest.rsvp.trim() !== "") {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "You have already replied to this invitation."
        },
        { status: 403 }
      );
    }

    if (wish && typeof wish === "string" && wish.trim().length > 0) {
      const { saveLocalWish } = await import("@/lib/wishes-store");
      saveLocalWish({
        name: existing.guest?.name || "Guest",
        initial: existing.guest?.initial || "",
        wish: wish.trim(),
      });
    }

    const scriptUrl = process.env.GOOGLE_SHEET_APP_SCRIPT_URL?.trim();

    if (scriptUrl) {
      try {
        const updateUrl = new URL(scriptUrl);
        updateUrl.searchParams.set("action", "update");
        updateUrl.searchParams.set("ic", inviteCode);
        updateUrl.searchParams.set("rsvp", rsvp);
        updateUrl.searchParams.set("countConform", String(countConform));
        updateUrl.searchParams.set("comment", comment || "");
        updateUrl.searchParams.set("wish", wish || "");
        if (phoneNumber) updateUrl.searchParams.set("phone", phoneNumber);

        const response = await fetch(updateUrl.toString(), {
          method: "GET",
          headers: { "Accept": "application/json" },
          cache: "no-store",
          redirect: "follow"
        });

        const data = await response.json();
        if (data.success) return NextResponse.json(data);
        // The sheet's own words are for us, not for a guest.
        console.error("Google Sheet did not save the reply:", data.error);
        const replied = /already/i.test(data.error || "");
        return NextResponse.json<ApiResponse>(
          {
            success: false,
            error: replied
              ? "You have already replied to this invitation."
              : "We could not save your reply just now. Please try again in a moment.",
          },
          { status: replied ? 403 : 502 }
        );
      } catch (err: unknown) {
        console.error("Error updating Google Sheet:", err);
        return NextResponse.json<ApiResponse>(
          {
            success: false,
            error: "We could not save your reply just now. Please try again in a moment."
          },
          { status: 502 }
        );
      }
    }

    // Without a sheet, the demo guest's reply is kept in memory
    if (existing.guest) {
      demoReply = {
        ...existing.guest,
        rsvp,
        countConform: Number(countConform) || 0,
        comment: comment || "",
        wish: wish || "",
        phoneNumber: phoneNumber || existing.guest.phoneNumber,
      };
      return NextResponse.json<ApiResponse<GuestRsvp>>({ success: true, data: demoReply });
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "We could not find your invitation. Please open the link we sent you." },
      { status: 404 }
    );
  } catch (err: unknown) {
    console.error("Error parsing request:", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "We could not read your reply. Please try again." },
      { status: 400 }
    );
  }
}

