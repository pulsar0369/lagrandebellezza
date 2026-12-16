import Image from "next/image";
import { publicImageUrl } from "@/lib/storage";
import { cn } from "@/lib/cn";

type Props = {
  src: string | null | undefined;
  alt: string | null | undefined;
  /** Shown on the placeholder so it is never mistaken for a real photograph. */
  placeholderLabel?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  tone?: "sand" | "mocha" | "espresso" | "ivory";
  quality?: 70 | 80;
};

const tones = {
  sand: "bg-sand text-espresso/60",
  mocha: "bg-mocha text-ivory/70",
  espresso: "bg-espresso-soft text-ivory/60",
  ivory: "bg-ivory-deep text-espresso/55",
};

/**
 * Renders an optimised Supabase Storage image (AVIF/WebP via next/image),
 * or a clearly labelled TEMPORARY placeholder until real salon photography
 * is uploaded. The container controls the aspect ratio (fill layout).
 */
export function ImageFrame({
  src,
  alt,
  placeholderLabel = "Fotografia in arrivo",
  sizes,
  priority,
  className,
  imageClassName,
  tone = "sand",
  quality = 80,
}: Props) {
  const url = publicImageUrl(src);
  return (
    <div className={cn(/\b(absolute|fixed|sticky)\b/.test(className ?? "") ? null : "relative", "overflow-hidden", className)}>
      {url ? (
        <Image
          src={url}
          alt={alt ?? ""}
          fill
          sizes={sizes}
          priority={priority}
          quality={quality}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <div
          className={cn("grain absolute inset-0 flex items-end", tones[tone])}
          data-placeholder="true"
          role="img"
          aria-label={`Segnaposto: ${placeholderLabel}`}
        >
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-[0.18]" preserveAspectRatio="none">
            <defs>
              <pattern id="lgb-lines" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="22" stroke="currentColor" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#lgb-lines)" />
          </svg>
          <span className="eyebrow relative z-[2] m-4 border border-current/40 px-2.5 py-1 text-[0.58rem] sm:m-5">
            {placeholderLabel}
          </span>
        </div>
      )}
    </div>
  );
}
