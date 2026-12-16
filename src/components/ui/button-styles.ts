import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "ghost" | "light" | "outline-light";
type Size = "md" | "lg" | "sm";

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap font-sans font-semibold uppercase tracking-[var(--tracking-button)] transition-[color,background-color,border-color,transform] duration-500 ease-[var(--ease-editorial)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary: "bg-espresso text-ivory hover:bg-mocha",
  outline: "border border-espresso/70 text-espresso hover:bg-espresso hover:text-ivory",
  ghost: "text-espresso hover:text-mocha",
  light: "bg-ivory text-espresso hover:bg-white",
  "outline-light": "border border-ivory/70 text-ivory hover:bg-ivory hover:text-espresso",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-5 text-[0.65rem]",
  md: "min-h-12 px-7 text-[0.7rem]",
  lg: "min-h-14 px-9 text-[0.72rem]",
};

export function buttonStyles(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}
