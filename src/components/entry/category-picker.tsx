import { cn } from "@/lib/cn";
import type { TransactionKind, Category } from "@/types/transaction";
import { iconMap } from "@/lib/icon-map";

type Props = {
  kind: TransactionKind;
  value: string | null;
  onChange: (id: string) => void;
  categories: Category[];
};

/** Horizontal row of pastel category circles. */
export function CategoryPicker({ value, onChange, categories }: Props) {
  return (
    <div
      role="group"
      aria-label="Category"
      className="no-scrollbar -mx-5 mt-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 py-2"
    >
      {categories.map((c) => {
        const Icon = iconMap[c.icon] ?? iconMap["shapes"];
        const selected = c.id === value;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(c.id)}
            className="flex min-w-[4.5rem] shrink-0 snap-start flex-col items-center gap-2 focus-visible:outline-none"
          >
            <span
              className={cn(
                "flex size-16 items-center justify-center rounded-full transition-shadow",
                c.color,
                selected && "ring-2 ring-ink ring-offset-2",
              )}
            >
              <Icon className="size-6" />
            </span>
            <span className={cn("whitespace-nowrap text-xs", selected ? "font-semibold" : "text-ink-soft")}>
              {c.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
