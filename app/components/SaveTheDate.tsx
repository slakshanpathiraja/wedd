import RingsLotus from "./RingsLotus";

/** Shown until the invitation can open. */
export default function SaveTheDate({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center px-6 pt-(--flowers-top) pb-(--flowers-bottom) text-center select-none ${className}`}
    >
      <span className="sr-only">Loading your invitation</span>

      <RingsLotus className="w-[clamp(6.5rem,17svh,9.5rem)] h-auto" />

      <p
        style={{ fontFamily: "var(--font-great-vibes), 'Great Vibes', 'Alex Brush', cursive" }}
        className="mt-[clamp(0.75rem,3svh,1.75rem)] text-[clamp(2.75rem,7.5svh,4rem)] leading-[1.25] text-wedding-green"
      >
        Save the Date
      </p>
    </div>
  );
}
