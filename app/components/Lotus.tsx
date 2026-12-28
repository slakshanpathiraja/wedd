/** A line-drawn lotus, for the ornament above the Poruwa ceremony. */
export default function Lotus({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 58 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M29 2c5.5 6 7.5 15 0 26-7.5-11-5.5-20 0-26z" />
      <path d="M23.5 8.5C20 7.5 17 7.3 14.5 7.5c.5 9 5.5 17 14.5 20.5" />
      <path d="M34.5 8.5c3.5-1 6.5-1.2 9-1-.5 9-5.5 17-14.5 20.5" />
      <path d="M14.8 14C10.5 13.5 6 14.2 2.5 16c4.5 8 15 13 26.5 12" />
      <path d="M43.2 14c4.3-.5 8.8.2 12.3 2-4.5 8-15 13-26.5 12" />
    </svg>
  );
}
