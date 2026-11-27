import type { ReactNode } from "react";

type PageHeaderProps = { title: string; action?: ReactNode };

export function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between pt-4">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      {action}
    </header>
  );
}
