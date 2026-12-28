"use client";

import { Problem, primaryButton, field, quietButton, serif, SheetBody, SheetFooter, Spinner } from "./RsvpSheet";

interface RsvpCodeFormProps {
  code: string;
  error: string;
  isLoading: boolean;
  onChange: (code: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

/** The popup's first step for someone who opened the card without their own link. */
export default function RsvpCodeForm({ code, error, isLoading, onChange, onSubmit, onClose }: RsvpCodeFormProps) {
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
        <p className="mt-2 text-[13px] leading-relaxed text-[#6B6656]">Enter the code from your invitation to reply.</p>
        <label htmlFor="invite-code" className="sr-only">
          Invitation code
        </label>
        <input
          id="invite-code"
          type="text"
          value={code}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Invitation code"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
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
        <button type="submit" disabled={isLoading || !code.trim()} className={primaryButton}>
          {isLoading && <Spinner />}
          {isLoading ? "Checking" : "Continue"}
        </button>
      </SheetFooter>
    </form>
  );
}
