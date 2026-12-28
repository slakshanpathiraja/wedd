const LEFT = { cx: 62, cy: 86, r: 32 };
const RIGHT = { cx: 98, cy: 86, r: 32 };
/** From the back to the front, by how far each petal leans when the flower is open. */
const PETALS = [-66, 66, -34, 34, 0];

/** The emblem of the loading page: two joined wedding rings and a lotus that opens above them. */
export default function RingsLotus({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="26 22 108 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rings-gold" gradientUnits="userSpaceOnUse" x1="36" y1="30" x2="120" y2="118">
          <stop offset="0" stopColor="#D9B45B" />
          <stop offset="0.55" stopColor="#B4914F" />
          <stop offset="1" stopColor="#8A6726" />
        </linearGradient>
        <linearGradient id="petal-fill" gradientUnits="userSpaceOnUse" x1="80" y1="28" x2="80" y2="62">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F3E4C3" />
        </linearGradient>
        {/* Each ring passes under the other once, so they look joined. */}
        <mask id="ring-left-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="140">
          <rect width="160" height="140" fill="#fff" />
          <path d="M70 70.2A32 32 0 0 1 90 55" stroke="#000" strokeWidth="7" />
        </mask>
        <mask id="ring-right-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="140">
          <rect width="160" height="140" fill="#fff" />
          <path d="M90 101.5A32 32 0 0 1 70 117" stroke="#000" strokeWidth="7" />
        </mask>
      </defs>

      {[
        { ring: LEFT, mask: "url(#ring-left-gap)" },
        { ring: RIGHT, mask: "url(#ring-right-gap)" },
      ].map(({ ring, mask }) => (
        <g key={mask} mask={mask}>
          <circle {...ring} stroke="url(#rings-gold)" strokeWidth="3" />
          <circle {...ring} pathLength="100" strokeWidth="1.6" strokeLinecap="round" className="ring-shine" />
        </g>
      ))}

      {PETALS.map((lean) => (
        <path
          key={lean}
          d="M80 28C87 36 90 48 80 63C70 48 73 36 80 28Z"
          fill="url(#petal-fill)"
          stroke="url(#rings-gold)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          className="lotus-petal"
          style={{ "--lean": `${lean}deg` } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}
