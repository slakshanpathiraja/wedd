import React from "react";
import Image from "next/image";

interface BgProps {
  children: React.ReactNode;
  className?: string;
}

export default function Bg({ children, className = "" }: BgProps) {
  return (
    <div
      className={`relative h-dvh w-full flex flex-col bg-gradient-to-b from-[#FAF8F5] via-[#FAF6F0] to-[#F3EDE2] text-stone-800 overflow-hidden print:h-auto print:overflow-visible print:bg-[#FAF7F2] print:bg-none ${className}`}
    >
      {/* Subtle Full-Body Background Pattern (bg.webp) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none select-none opacity-[0.03] overflow-hidden print:hidden"
      >
        <Image
          src="/bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Flower arch, fixed to the top of the browser */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-(--arch) z-0 pointer-events-none select-none leading-none overflow-hidden print:hidden"
      >
        <Image
          src="/bg4.webp"
          alt=""
          width={1003}
          height={366}
          priority
          className="w-full h-auto aspect-[1003/366] object-cover object-top"
        />
      </div>

      {/* Centered Slowly Rotating Mandala (bg2.webp) - Masked along 10-to-4 clock line */}
      <div
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(210deg, black 46%, transparent 54%)",
          WebkitMaskImage: "linear-gradient(210deg, black 46%, transparent 54%)",
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none select-none print:hidden"
      >
        <div className="w-[320px] h-[320px] sm:w-[380px] sm:h-[380px] md:w-[440px] md:h-[440px] opacity-[0.05] animate-mandala-spin flex items-center justify-center origin-center">
          <Image
            src="/bg2.webp"
            alt=""
            width={1200}
            height={1200}
            priority
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Footer flowers, fixed to the bottom of the browser: one garland across a phone, a corner on each side of wider screens */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-0 pointer-events-none select-none leading-none overflow-hidden print:hidden"
      >
        <Image
          src="/footer.webp"
          alt=""
          width={1400}
          height={500}
          sizes="100vw"
          loading="eager"
          className="w-full h-auto aspect-[1400/500] min-[449px]:hidden"
        />
        <div className="hidden min-[449px]:flex items-end justify-between">
          <Image
            src="/footer-corner.webp"
            alt=""
            width={980}
            height={706}
            sizes="(max-width: 1023px) 36vw, 30vw"
            loading="eager"
            className="w-[36%] lg:w-[30%] max-w-[520px] h-auto aspect-[980/706]"
          />
          <Image
            src="/footer-corner.webp"
            alt=""
            width={980}
            height={706}
            sizes="(max-width: 1023px) 36vw, 30vw"
            loading="eager"
            className="w-[36%] lg:w-[30%] max-w-[520px] h-auto aspect-[980/706] -scale-x-100"
          />
        </div>
      </div>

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
