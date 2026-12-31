import Image from "next/image";
import type { CardPicture } from "@/lib/pictures";

const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

interface PictureProps {
  picture: CardPicture;
  /** Only screens this fits download it. */
  media?: string;
  /** Flowers come first, before everything else that is only a background. */
  first?: boolean;
  className?: string;
}

/** Artwork of the card, straight from its file: it is already as small as it should be. */
export default function Picture({ picture, media, first = false, className }: PictureProps) {
  return (
    <picture className="contents">
      {media && <source media={`not all and ${media}`} srcSet={NOTHING} />}
      {picture.avif && <source type="image/avif" srcSet={picture.avif.src} />}
      <Image
        src={picture.webp}
        alt=""
        unoptimized
        loading="eager"
        fetchPriority={first ? "high" : "low"}
        className={className}
      />
    </picture>
  );
}
