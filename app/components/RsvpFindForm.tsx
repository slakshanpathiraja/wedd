"use client";

import { Problem, primaryButton, field, quietButton, serif, SheetBody, SheetFooter, Spinner } from "./RsvpSheet";

interface RsvpFindFormProps {
  mobile: string;
  error: string;
  isLoading: boolean;
  onChange: (mobile: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

/** The popup's first step for someone who opened the card without their own link. */
export default function RsvpFindForm({ mobile, error, isLoading, onChange, onSubmit, onClose }: RsvpFindFormProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex min-h-0 flex-auto flex-col"
    >
      <SheetBody>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7A3C]">RSVP</p>
        <h2 style={serif} className="mt-1.5 pr-10 text-[1.75rem] font-semibold leading-tight">
          Find your invitation
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#6B6656]">Enter your mobile number to reply. Use the number we have for you.</p>
        <label htmlFor="guest-mobile" className="sr-only">
          Mobile number
        </label>
        <input
          id="guest-mobile"
          type="tel"
          value={mobile}
          onChange={(event) => onChange(event.target.value)}
          placeholder="077 123 4567"
          autoComplete="tel"
          required
          autoFocus
          disabled={isLoading}
          className={`${field} mt-6 mb-3 h-14 text-center font-medium tracking-[0.14em] placeholder:font-normal placeholder:tracking-normal`}
        />
        {error && <Problem>{error}</Problem>}
      </SheetBody>
      <SheetFooter>
        <button type="button" onClick={onClose} className={quietButton}>
          Later
        </button>
        <button type="submit" disabled={isLoading || !mobile.trim()} className={primaryButton}>
          {isLoading && <Spinner />}
          {isLoading ? "Checking" : "Continue"}
        </button>
      </SheetFooter>
    </form>
  );
}
