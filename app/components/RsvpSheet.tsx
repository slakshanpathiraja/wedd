"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

export const serif: React.CSSProperties = { fontFamily: "var(--font-garamond), 'Cormorant Garamond', Georgia, serif" };
const sans: React.CSSProperties = { fontFamily: "var(--font-montserrat), 'Montserrat', sans-serif" };

const button =
  "h-12 rounded-full text-[13px] font-semibold tracking-wide whitespace-nowrap transition active:scale-[0.98] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#B4914F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDFBF7] flex items-center justify-center gap-2.5";
export const primaryButton = `${button} flex-1 px-6 bg-[#4A4633] text-[#FDFBF7] shadow-[0_10px_24px_-10px_rgba(74,70,51,0.7)] hover:bg-[#3A3728] disabled:bg-[#D9D3C4] disabled:text-[#8A8064] disabled:shadow-none disabled:cursor-default`;
export const quietButton = `${button} px-6 text-[#6B6656] hover:bg-[#B4914F]/10 hover:text-[#3A362C]`;

// 16px text: with anything smaller, iPhones zoom the page in when a field is tapped.
export const field =
  "w-full rounded-2xl border border-[#E4DAC6] bg-white px-4 text-base text-[#33312C] placeholder:text-[#B5AE9C] outline-none transition focus:border-[#B4914F] focus:ring-4 focus:ring-[#B4914F]/15 disabled:opacity-60";

export function Spinner() {
  return <span className="size-4 shrink-0 rounded-full border-2 border-white/30 border-t-white animate-spin" />;
}

export function Problem({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl bg-[#FBEDEA] px-4 py-3 text-[13px] leading-relaxed text-[#9B3B2E]">
      {children}
    </p>
  );
}

/** The part above the buttons. It scrolls only when the screen is too short for it. */
export function SheetBody({ children }: { children: React.ReactNode }) {
  return <div className="flex-auto min-h-0 overflow-y-auto overscroll-contain px-6 pt-8 pb-6 sm:px-9 sm:pt-9">{children}</div>;
}

export function SheetFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="shrink-0 flex items-center gap-2 border-t border-[#EDE5D5] px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-9 sm:pb-5">
      {children}
    </div>
  );
}

interface RsvpSheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** The RSVP popup: it comes up from the bottom of a phone, and sits in the middle of wider screens. */
export default function RsvpSheet({ open, onClose, children }: RsvpSheetProps) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement;
    if (!panel.current?.contains(before)) panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A271F]/45 backdrop-blur-[3px] sm:items-center sm:p-6 print:hidden"
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="RSVP"
            tabIndex={-1}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={sans}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-[#FDFBF7] text-[#33312C] shadow-[0_30px_80px_-20px_rgba(42,39,31,0.55)] outline-none sm:max-h-[90dvh] sm:max-w-[30rem] sm:rounded-[2rem]"
          >
            <span aria-hidden="true" className="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-[#DDD3BF] sm:hidden" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-[#F4EEE2] text-[#6B6656] outline-none transition hover:bg-[#EADFCB] hover:text-[#33312C] focus-visible:ring-2 focus-visible:ring-[#B4914F] cursor-pointer"
            >
              <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
