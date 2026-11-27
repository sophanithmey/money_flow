import type { ReactNode } from "react";

/** Centered mobile-first column. Screens own their own vertical layout. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-app flex-col bg-white px-5 pb-24 pt-safe-top">
      {children}
    </main>
  );
}
