"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatGuestInvitationName } from "@/lib/guest-name";
import { Alcohol, Food, readPreferences, writePreferences } from "@/lib/preferences";
import { GuestRsvp } from "@/lib/types";
import ChoiceToggle from "./ChoiceToggle";
import { field, primaryButton, Problem, quietButton, serif, SheetBody, SheetFooter, Spinner } from "./RsvpSheet";

interface RsvpFormProps {
  guest: GuestRsvp;
  /** The number they were found by, when they came without their own link. */
  mobile?: string;
  onSuccess?: (updatedGuest: GuestRsvp) => void;
  onClose: () => void;
}

const CHOICES = ["Attending", "Declined"] as const;

/** A heart with a spark for "yes", a letter with a small heart for "sorry". Solid once it is chosen. */
function ReplyIcon({ attending, solid, className }: { attending: boolean; solid: boolean; className: string }) {
  const line = { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
      {attending ? (
        <>
          <path
            {...line}
            fill="currentColor"
            fillOpacity={solid ? 1 : 0.14}
            d="M10.8 20.6s-8-4.4-8-10.5C2.8 7.5 4.8 5.5 7.2 5.5c1.5 0 2.8.8 3.6 2 .8-1.2 2.1-2 3.6-2 2.4 0 4.4 2 4.4 4.6 0 6.1-8 10.5-8 10.5z"
          />
          <path fill="currentColor" d="M20.2 1.2c.35 1.9 1 2.55 2.9 2.9-1.9.35-2.55 1-2.9 2.9-.35-1.9-1-2.55-2.9-2.9 1.9-.35 2.55-1 2.9-2.9z" />
        </>
      ) : (
        <>
          <rect {...line} x="2" y="8" width="17" height="12.5" rx="3.2" fill="currentColor" fillOpacity={solid ? 0.3 : 0.14} />
          <path {...line} d="M3 10.3l5.7 4a3.1 3.1 0 003.6 0l5.7-4" />
          <path fill="currentColor" d="M19.8 7.2s-3.3-1.8-3.3-4.2c0-1 .8-1.8 1.75-1.8.65 0 1.2.3 1.55.8.35-.5.9-.8 1.55-.8.95 0 1.75.8 1.75 1.8 0 2.4-3.3 4.2-3.3 4.2z" />
        </>
      )}
    </svg>
  );
}

const label = "mb-2 block text-[13px] font-medium text-[#4A4633]";
const step =
  "flex size-10 items-center justify-center rounded-full bg-[#F4EEE2] text-[#4A4633] outline-none transition hover:bg-[#EADFCB] focus-visible:ring-2 focus-visible:ring-[#B4914F] disabled:opacity-35 disabled:hover:bg-[#F4EEE2] cursor-pointer disabled:cursor-default";
const stepIcon = { className: "size-4", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", viewBox: "0 0 24 24" } as const;

const isAttending = (reply: string) => /attend|yes/i.test(reply);

export default function RsvpForm({ guest: initialGuest, mobile = "", onSuccess, onClose }: RsvpFormProps) {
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

  const [food, setFood] = useState<Food | "">("");
  const [alcohol, setAlcohol] = useState<Alcohol | "">("");
  // Set once they try to send the reply without choosing
  const [askChoices, setAskChoices] = useState<boolean>(false);
  const [wish, setWish] = useState<string>(initialGuest.wish || "");

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [justSubmitted, setJustSubmitted] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");

  // Lock status: true if already submitted previously OR just submitted right now
  const isLocked = alreadySubmitted || justSubmitted;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLocked) return;

    const declined = rsvpStatus === "Declined";
    if (!declined && (!food || !alcohol)) {
      setAskChoices(true);
      // Brings the first one without an answer into view
      e.currentTarget.querySelector<HTMLInputElement>(`input[name="${food ? "alcohol" : "food"}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        // A guest without a code in the sheet is found again by the number they gave.
        inviteCode: guest.inviteCode || mobile,
        rsvp: rsvpStatus,
        countConform: declined ? 0 : countConform,
        comment: declined || !food || !alcohol ? "" : writePreferences(food, alcohol, initialGuest.comment),
        wish: wish.trim(),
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
    const { choices, note } = readPreferences(guest.comment || "");
    const answers: [string, string][] = [
      ["Reply", attending ? "Joyfully accepted" : "Sorry, unable to come"],
      ...(attending ? [["Guests", String(count)] as [string, string]] : []),
      ...choices,
    ];
    return (
      <>
        <SheetBody>
          <div className="pt-4 text-center">
            <motion.div
              initial={justSubmitted ? { scale: 0.6, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
              className="mx-auto flex size-16 items-center justify-center rounded-[1.4rem] bg-linear-to-br from-[#CDAA66] to-[#A17C3A] text-white shadow-[0_14px_28px_-12px_rgba(161,124,58,0.9)]"
            >
              <ReplyIcon attending={attending} solid className="size-8" />
            </motion.div>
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
            {note && (
              <div className="py-3.5">
                <dt className="text-[#8A8064]">Notes</dt>
                <dd className="mt-1 leading-relaxed">{note}</dd>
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
        <h2 style={serif} className="px-10 text-center text-[1.75rem] font-semibold leading-tight text-balance">
          {name === "You" ? "Will you join us?" : name}
        </h2>
        <p className="mt-1.5 text-center text-[13px] text-[#6B6656]">Thursday, 11 March 2027 at 9.00 AM</p>

        <fieldset className="mt-6">
          <legend className="sr-only">Will you be attending?</legend>
          <div className="space-y-2.5">
            {CHOICES.map((value) => {
              const chosen = rsvpStatus === value;
              const attending = value === "Attending";
              return (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-4 rounded-3xl border p-3 pr-5 transition duration-200 active:scale-[0.99] has-focus-visible:ring-4 has-focus-visible:ring-[#B4914F]/25 ${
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
                    className={`flex size-12 shrink-0 items-center justify-center rounded-2xl transition duration-300 ${
                      chosen
                        ? "bg-linear-to-br from-[#CDAA66] to-[#A17C3A] text-white shadow-[0_8px_16px_-8px_rgba(161,124,58,0.9)]"
                        : "bg-[#F4EEE2] text-[#8A7A55]"
                    }`}
                  >
                    <ReplyIcon attending={attending} solid={chosen} className="size-6" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold leading-snug">
                      {attending ? "Joyfully accept" : "Sorry, unable to come"}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-[#7A7466]">
                      {guest.countInvite > 1 ? "We" : "I"} {attending ? "will be there" : "will miss your special day"}
                    </span>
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
          {rsvpStatus !== "Declined" && (
            <>
              <ChoiceToggle
                legend="Food"
                name="food"
                value={food}
                onChange={setFood}
                missing={askChoices && !food}
                options={[
                  { value: "Vegetarian", text: "Vegetarian", icon: "leaf" },
                  { value: "Non-vegetarian", text: "Non-vegetarian", icon: "cutlery" },
                ]}
              />
              <ChoiceToggle
                legend="Alcoholic drinks"
                name="alcohol"
                value={alcohol}
                onChange={setAlcohol}
                missing={askChoices && !alcohol}
                options={[
                  { value: "Yes", text: "Yes, please", icon: "glass" },
                  { value: "No", text: "No, thank you", icon: "noGlass" },
                ]}
              />
            </>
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
