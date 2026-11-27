import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ChipTone = "mint" | "peach" | "lavender" | "sky" | "butter" | "rose" | "neutral";

const tones: Record<ChipTone, string> = {
  mint: "bg-pastel-mint",
  peach: "bg-pastel-peach",
  lavender: "bg-pastel-lavender",
  sky: "bg-pastel-sky",
  butter: "bg-pastel-butter",
  rose: "bg-pastel-rose",
  neutral: "bg-white ring-1 ring-line",
};

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: ChipTone;
  selected?: boolean;
};

/** Rounded chip. Selected chips invert to black with white text. */
export function Chip({ tone = "neutral", selected, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-chip px-4 text-sm font-medium",
        "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
        selected ? "bg-ink text-white" : cn(tones[tone], "text-ink"),
        className,
      )}
      {...props}
    />
  );
}
