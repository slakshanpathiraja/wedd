import RingsLotus from "./components/RingsLotus";

export default function Loading() {
  return (
    <div
      role="status"
      className="flex-1 min-h-0 w-full flex flex-col items-center justify-center px-6 pt-(--flowers-top) pb-(--flowers-bottom) text-center select-none"
    >
      <span className="sr-only">Loading your invitation</span>

      <RingsLotus className="w-[clamp(6.5rem,17svh,9.5rem)] h-auto" />

      <p
        style={{ fontFamily: "var(--font-great-vibes), 'Great Vibes', 'Alex Brush', cursive" }}
        className="mt-[clamp(0.75rem,3svh,1.75rem)] text-[clamp(2.75rem,7.5svh,4rem)] leading-[1.25] text-wedding-green"
      >
        Save the Date
      </p>

      {/* Light runs along the line while the invitation is on its way */}
      <div aria-hidden="true" className="loading-line mt-[clamp(0.5rem,2svh,1rem)]" />
    </div>
  );
}
