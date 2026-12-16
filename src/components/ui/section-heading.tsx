import { cn } from "@/lib/cn";
import { SplitText } from "@/components/motion";

export function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  as: Tag = "h2",
  className,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  intro?: string | null;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <header className={cn(align === "center" && "mx-auto text-center", "max-w-3xl", className)}>
      <p className={cn("flex items-center gap-4", align === "center" && "justify-center")}>
        {index ? <span className="section-index">{index}</span> : null}
        <span className={cn("eyebrow", tone === "dark" ? "text-mocha" : "text-champagne-light")}>{eyebrow}</span>
      </p>
      <SplitText
        as={Tag}
        text={title}
        className={cn(
          "mt-5 block",
          Tag === "h1" ? "text-display-lg" : "text-display-md",
          tone === "dark" ? "text-espresso" : "text-ivory",
        )}
      />
      {intro ? (
        <p className={cn("mt-6 max-w-xl text-lg leading-relaxed", align === "center" && "mx-auto", tone === "dark" ? "text-muted-strong" : "text-ivory/75")}>
          {intro}
        </p>
      ) : null}
    </header>
  );
}
