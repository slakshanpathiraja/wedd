"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { GuestRsvp } from "@/lib/types";
import { field, primaryButton, Problem, quietButton, serif, SheetBody, SheetFooter, Spinner } from "./RsvpSheet";

interface RsvpFormProps {
  guest: GuestRsvp;
  onSuccess?: (updatedGuest: GuestRsvp) => void;
  onClose: () => void;
}

const CHOICES = [
  {
    value: "Attending",
    title: "Joyfully accept",
    note: "I will be there",
    icon: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z",
  },
  {
    value: "Declined",
    title: "Regretfully decline",
    note: "I can't make it",
    icon: "M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0l-8.69 5.516a2 2 0 01-2.12 0L2.25 6.75",
  },
] as const;

const label = "mb-2 block text-[13px] font-medium text-[#4A4633]";
const step =
  "flex size-10 items-center justify-center rounded-full bg-[#F4EEE2] text-[#4A4633] outline-none transition hover:bg-[#EADFCB] focus-visible:ring-2 focus-visible:ring-[#B4914F] disabled:opacity-35 disabled:hover:bg-[#F4EEE2] cursor-pointer disabled:cursor-default";
const stepIcon = { className: "size-4", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", viewBox: "0 0 24 24" } as const;

const isAttending = (reply: string) => /attend|yes/i.test(reply);

export default function RsvpForm({ guest: initialGuest, onSuccess, onClose }: RsvpFormProps) {
  const [guest, setGuest] = useState<GuestRsvp>(initialGuest);

  // Check if RSVP is already filled in the sheet
  const alreadySubmitted = Boolean(initialGuest.rsvp && initialGuest.rsvp.trim() !== "");

  // Form input states
  const [rsvpStatus, setRsvpStatus] = useState<"Attending" | "Declined" | "">(
    initialGuest.rsvp && (initialGuest.rsvp.toLowerCase().includes("attend") || initialGuest.rsvp.toLowerCase() === "yes")
      ? "Attending"
      : initialGuest.rsvp && (initialGuest.rsvp.toLowerCase().includes("decline") || initialGuest.rsvp.toLowerCase() === "no")
      ? "Declined"
      : "Attending"
  );

  const [countConform, setCountConform] = useState<number>(
    initialGuest.countConform > 0
      ? initialGuest.countConform
      : Math.max(1, initialGuest.countInvite)
  );

  const [phoneNumber, setPhoneNumber] = useState<string>(initialGuest.phoneNumber || "");
  const [comment, setComment] = useState<string>(initialGuest.comment || "");
  const [wish, setWish] = useState<string>(initialGuest.wish || "");

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [justSubmitted, setJustSubmitted] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");

  // Lock status: true if already submitted previously OR just submitted right now
  const isLocked = alreadySubmitted || justSubmitted;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        inviteCode: guest.inviteCode,
        rsvp: rsvpStatus,
        countConform: rsvpStatus === "Declined" ? 0 : countConform,
        comment: rsvpStatus === "Declined" ? "" : comment.trim(),
        wish: wish.trim(),
        phoneNumber: phoneNumber.trim(),
      };

      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setJustSubmitted(true);
        const updated = result.data || { ...guest, ...payload };
        setGuest(updated);
        onSuccess?.(updated);
      } else {
        setSubmitError(result.error || "Failed to update RSVP. Please try again.");
      }
    } catch (err: unknown) {
      console.error(err);
      setSubmitError("Failed to submit RSVP. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const name = formatGuestInvitationName(guest);

  if (isLocked) {
    const attending = isAttending(guest.rsvp || rsvpStatus);
    const count = guest.countConform ?? countConform;
    const answers: [string, string][] = [
      ["Reply", attending ? "Joyfully accepted" : "Regretfully declined"],
      ...(attending ? [["Guests", String(count)] as [string, string]] : []),
      ...(guest.phoneNumber ? [["Phone", String(guest.phoneNumber)] as [string, string]] : []),
    ];
    return (
      <>
        <SheetBody>
          <div className="pt-4 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#B4914F]/12 text-[#9A7A3C] ring-8 ring-[#B4914F]/5">
              <svg className="size-7" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  initial={{ pathLength: justSubmitted ? 0 : 1 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
                />
              </svg>
            </div>
            <h2 style={serif} className="mt-5 text-[1.9rem] font-semibold leading-tight">
              {justSubmitted ? "Thank you!" : "Your reply is saved"}
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-[#6B6656]">
              {attending
                ? "We look forward to celebrating with you."
                : "We will miss you. Thank you for letting us know."}
            </p>
          </div>

          <dl className="mt-7 divide-y divide-[#EDE5D5] border-y border-[#EDE5D5] text-[13px]">
            {answers.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-6 py-3.5">
                <dt className="text-[#8A8064]">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
            {guest.comment && (
              <div className="py-3.5">
                <dt className="text-[#8A8064]">Food and other notes</dt>
                <dd className="mt-1 leading-relaxed">{guest.comment}</dd>
              </div>
            )}
            {guest.wish && (
              <div className="py-3.5">
                <dt className="text-[#8A8064]">Your wishes</dt>
                <dd style={serif} className="mt-1 text-lg italic leading-snug">
                  &ldquo;{guest.wish}&rdquo;
                </dd>
              </div>
            )}
          </dl>
        </SheetBody>
        <SheetFooter>
          <button type="button" onClick={onClose} className={primaryButton}>
            Done
          </button>
        </SheetFooter>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-auto flex-col">
      <SheetBody>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7A3C]">RSVP</p>
        <h2 style={serif} className="mt-1.5 pr-10 text-[1.75rem] font-semibold leading-tight text-balance">
          {name === "You" ? "Will you join us?" : name}
        </h2>
        <p className="mt-1.5 text-[13px] text-[#6B6656]">Thursday, 11 March 2027 at 9.25 AM</p>

        <fieldset className="mt-6">
          <legend className="sr-only">Will you be attending?</legend>
          <div className="grid grid-cols-2 gap-3">
            {CHOICES.map(({ value, title, note, icon }) => {
              const chosen = rsvpStatus === value;
              return (
                <label
                  key={value}
                  className={`relative flex cursor-pointer flex-col rounded-3xl border p-4 transition duration-200 has-focus-visible:ring-4 has-focus-visible:ring-[#B4914F]/25 ${
                    chosen
                      ? "border-[#B4914F] bg-[#B4914F]/10 shadow-[0_10px_24px_-16px_rgba(180,145,79,0.9)]"
                      : "border-[#E4DAC6] bg-white hover:border-[#CDB988]"
                  }`}
                >
                  <input
                    type="radio"
                    name="attendance"
                    value={value}
                    checked={chosen}
                    onChange={() => setRsvpStatus(value)}
                    className="sr-only"
                  />
                  <span
                    className={`flex size-9 items-center justify-center rounded-full transition-colors ${
                      chosen ? "bg-[#B4914F] text-white" : "bg-[#F4EEE2] text-[#8A8064]"
                    }`}
                  >
                    <svg className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <path d={icon} />
                    </svg>
                  </span>
                  <span className="mt-3 text-sm font-semibold">{title}</span>
                  <span className="mt-0.5 text-xs leading-snug text-[#7A7466]">{note}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute right-4 top-4 flex size-5 items-center justify-center rounded-full border transition ${
                      chosen ? "border-[#B4914F] bg-[#B4914F] text-white" : "border-[#D9CDB4]"
                    }`}
                  >
                    {chosen && (
                      <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <AnimatePresence initial={false}>
          {rsvpStatus === "Attending" && guest.countInvite > 1 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex items-center justify-between gap-4 rounded-3xl border border-[#E4DAC6] bg-white py-3 pl-5 pr-3">
                <div>
                  <p className="text-sm font-semibold">Guests</p>
                  <p className="mt-0.5 text-xs text-[#7A7466]">{guest.countInvite} seats are kept for you</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="One guest less"
                    onClick={() => setCountConform((prev) => Math.max(1, prev - 1))}
                    disabled={countConform <= 1}
                    className={step}
                  >
                    <svg {...stepIcon}>
                      <path d="M6 12h12" />
                    </svg>
                  </button>
                  <span aria-live="polite" className="w-9 text-center text-lg font-semibold tabular-nums">
                    {countConform}
                  </span>
                  <button
                    type="button"
                    aria-label="One guest more"
                    onClick={() => setCountConform((prev) => Math.min(guest.countInvite, prev + 1))}
                    disabled={countConform >= guest.countInvite}
                    className={step}
                  >
                    <svg {...stepIcon}>
                      <path d="M12 6v12M6 12h12" />
                    </svg>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="phone-input" className={label}>
              Phone number
            </label>
            <input
              id="phone-input"
              type="tel"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="077 123 4567"
              className={`${field} h-12`}
            />
          </div>

          {rsvpStatus !== "Declined" && (
            <div>
              <label htmlFor="comment-input" className={label}>
                Food and other notes <span className="font-normal text-[#9A927F]">(optional)</span>
              </label>
              <input
                id="comment-input"
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Vegetarian, allergies"
                className={`${field} h-12`}
              />
            </div>
          )}

          <div>
            <label htmlFor="wish-input" className={label}>
              Wishes for the couple <span className="font-normal text-[#9A927F]">(optional)</span>
            </label>
            <textarea
              id="wish-input"
              rows={2}
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              placeholder="Write a few warm words"
              className={`${field} block resize-none py-3 leading-relaxed`}
            />
          </div>

          {submitError && <Problem>{submitError}</Problem>}
        </div>
      </SheetBody>

      <SheetFooter>
        <button type="button" onClick={onClose} className={quietButton}>
          Later
        </button>
        <button type="submit" disabled={isSubmitting || !rsvpStatus} className={primaryButton}>
          {isSubmitting && <Spinner />}
          {isSubmitting ? "Sending" : rsvpStatus === "Declined" ? "Send reply" : "Confirm attendance"}
        </button>
      </SheetFooter>
    </form>
  );
}
