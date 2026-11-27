import type { Category } from "@/types/transaction";
import { iconMap } from "@/lib/icon-map";
import { cn } from "@/lib/cn";

type Props = { category: Category | null };

export function CategoryPill({ category }: Props) {
  if (!category) return null;
  const Icon = iconMap[category.icon] ?? iconMap["shapes"];
  return (
    <div className="mt-3 flex items-center gap-2">
      <span className={cn("flex size-7 items-center justify-center rounded-full", category.color)}>
        <Icon className="size-4" />
      </span>
      <span className="text-sm font-medium text-ink-soft">{category.name}</span>
    </div>
  );
}
