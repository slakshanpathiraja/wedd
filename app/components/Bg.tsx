import React from "react";
import { ARCH, CORNER, GARLAND, MANDALA, PATTERN } from "@/lib/pictures";
import Flowers, { StartFlowers } from "./Flowers";
import Picture from "./Picture";

interface BgProps {
  children: React.ReactNode;
  className?: string;
}

export default function Bg({ children, className = "" }: BgProps) {
  return (
    <div
      className={`relative h-dvh w-full flex flex-col bg-gradient-to-b from-[#FAF8F5] via-[#FAF6F0] to-[#F3EDE2] text-stone-800 overflow-hidden print:h-auto print:overflow-visible print:bg-[#FAF7F2] print:bg-none ${className}`}
    >
      {/* Subtle Full-Body Background Pattern (pattern.avif) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none select-none opacity-[0.03] overflow-hidden print:hidden"
      >
        <Picture picture={PATTERN} className="absolute inset-0 w-full h-full object-cover object-center" />
      </div>

      {/* Flower arch, fixed to the top of the browser */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-(--arch) z-0 pointer-events-none select-none leading-none overflow-hidden print:hidden"
      >
        <Flowers picture={ARCH} />
      </div>

      {/* Centered Slowly Rotating Mandala (mandala.webp) - Masked along 10-to-4 clock line, hidden while the invitation loads */}
      <div
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(210deg, black 46%, transparent 54%)",
          WebkitMaskImage: "linear-gradient(210deg, black 46%, transparent 54%)",
        }}
        className="mandala absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none select-none print:hidden"
      >
        <div className="w-[320px] h-[320px] sm:w-[380px] sm:h-[380px] md:w-[440px] md:h-[440px] opacity-[0.05] animate-mandala-spin flex items-center justify-center origin-center">
          <Picture picture={MANDALA} className="w-full h-full object-contain" />
        </div>
      </div>

      {/* Footer flowers, fixed to the bottom of the browser: one garland across a phone, a corner on each side of wider screens */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-0 pointer-events-none select-none leading-none overflow-hidden print:hidden"
      >
        <Flowers picture={GARLAND} media="(max-width: 448.98px)" className="min-[449px]:hidden" />
        <div className="hidden min-[449px]:flex items-end justify-between">
          {["", "-scale-x-100"].map((side) => (
            <Flowers
              key={side}
              picture={CORNER}
              media="(min-width: 449px)"
              className={`w-[36%] lg:w-[30%] max-w-[520px] ${side}`}
            />
          ))}
        </div>
      </div>
      <StartFlowers />

      {/* Content Layer (renders above the background image) */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col w-full items-center">
        {children}
      </div>
    </div>
  );
}

// HOC pattern support
export function withBg<P extends object>(Component: React.ComponentType<P>) {
  return function WithBgComponent(props: P) {
    return (
      <Bg>
        <Component {...props} />
      </Bg>
    );
  };
}
