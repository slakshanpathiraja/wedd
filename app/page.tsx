import type { Metadata } from "next";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { inviteCodeFrom } from "@/lib/invite-code";
import { linkPreview } from "@/lib/link-preview";
import { getGuestByCode } from "@/lib/sheet";
import WeddingCard from "./components/WeddingCard";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/** A shared guest link shows the guest's name in the chat. */
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const code = inviteCodeFrom(await searchParams);
  const guest = code ? (await getGuestByCode(code)).guest : undefined;
  const name = formatGuestInvitationName(guest);
  return linkPreview(code ? { code, name: name === "You" ? undefined : name } : undefined);
}

export default async function Home({ searchParams }: PageProps) {
  const ic = inviteCodeFrom(await searchParams);

  let guest = undefined;
  let codeError: string | undefined = undefined;

  if (ic) {
    const res = await getGuestByCode(ic);
    if (res.success && res.guest) {
      guest = res.guest;
    } else {
      codeError = res.error || `Invitation code '${ic}' was not found.`;
    }
  }

  // Always render the invitation card first, with guest passed into it
  return (
    <main className="w-full h-dvh overflow-hidden print:h-auto print:overflow-visible flex items-center justify-center">
      <WeddingCard guest={guest} initialCode={ic} codeError={codeError} />
    </main>
  );
}
