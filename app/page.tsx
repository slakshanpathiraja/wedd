import type { Metadata } from "next";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { inviteCodeFrom } from "@/lib/invite-code";
import { linkPreview } from "@/lib/link-preview";
import { findGuest } from "@/lib/sheet";
import WeddingCard from "./components/WeddingCard";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/** A shared guest link shows the guest's name in the chat. */
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const code = inviteCodeFrom(await searchParams);
  const guest = code ? (await findGuest(code)).guest : undefined;
  const name = formatGuestInvitationName(guest);
  return {
    ...linkPreview(name === "You" ? undefined : name),
    // A guest's own link has their name in it.
    ...(code ? { robots: { index: false } } : {}),
  };
}

export default async function Home({ searchParams }: PageProps) {
  const ic = inviteCodeFrom(await searchParams);

  const { guest, problem } = ic ? await findGuest(ic) : {};
  const linkError =
    problem &&
    (problem === "down"
      ? "We could not open your invitation just now. Please open your link again, or enter your mobile number."
      : "We could not find your invitation from this link. Please enter your mobile number.");

  // Always render the invitation card first, with guest passed into it
  return (
    <main className="w-full h-dvh overflow-hidden print:h-auto print:overflow-visible flex items-center justify-center">
      <WeddingCard guest={guest} linkCode={ic} linkError={linkError} />
    </main>
  );
}
