/** Gold dust that rises with the names while the rest of the invitation appears. */
export default function MagicDust() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-20 overflow-hidden pointer-events-none select-none print:hidden">
      {Array.from({ length: 44 }, (_, i) => {
        // Spread evenly without looking like a grid.
        const across = ((i * 0.618) % 1) - 0.5;
        const down = ((i * 0.381 + 0.2) % 1) - 0.5;
        const size = 3 + ((i * 7) % 5);
        return (
          <span
            key={i}
            className="magic-dust"
            style={
              {
                left: `calc(50% + min(100vw, 34rem) * ${(across * 0.8).toFixed(3)})`,
                top: `${(50 + down * 26).toFixed(1)}%`,
                width: size,
                height: size,
                "--at": `${(2.1 + ((i * 0.27) % 1) * 1).toFixed(2)}s`,
                "--for": `${(1.3 + ((i * 0.43) % 1) * 1).toFixed(2)}s`,
                "--drift": `${(across * 90).toFixed(0)}px`,
                "--rise": `${(-14 - ((i * 0.71) % 1) * 26).toFixed(0)}dvh`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
