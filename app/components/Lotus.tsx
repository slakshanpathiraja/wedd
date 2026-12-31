import { LOTUS } from "@/lib/lotus";

/** A line-drawn lotus, for the ornament above the Poruwa ceremony. */
export default function Lotus({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${LOTUS.width} ${LOTUS.height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={LOTUS.stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {LOTUS.petals.map((petal) => (
        <path key={petal} d={petal} />
      ))}
    </svg>
  );
}
