import Image from "next/image";
import { publicImageUrl } from "@/lib/storage";
import { cn } from "@/lib/cn";

/**
 * Uses the official logo once uploaded in Settings. Until then, a typographic
 * wordmark of the salon name is shown (a temporary treatment, not a logo).
 */
export function Wordmark({
  logoPath,
  logoAlt,
  tone = "dark",
  className,
}: {
  logoPath?: string | null;
  logoAlt?: string | null;
  tone?: "dark" | "light";
  className?: string;
}) {
  const url = publicImageUrl(logoPath);
  if (url) {
    return (
      <span className={cn("relative block h-10 w-40 sm:h-12 sm:w-48", className)}>
        <Image src={url} alt={logoAlt ?? "La Grande Bellezza Hair & Beauty"} fill sizes="200px" className="object-contain object-left" priority />
      </span>
    );
  }
  return (
    <span className={cn("flex flex-col leading-none", tone === "dark" ? "text-espresso" : "text-ivory", className)}>
      <span className="whitespace-nowrap font-display text-[1.45rem] tracking-[0.01em] sm:text-[1.75rem]">
        La Grande <em className="font-light">Bellezza</em>
      </span>
      <span className="mt-1 whitespace-nowrap text-[0.55rem] font-semibold uppercase tracking-[0.42em] opacity-75">Hair &amp; Beauty</span>
    </span>
  );
}
