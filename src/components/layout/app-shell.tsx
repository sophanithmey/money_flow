import type { ReactNode } from "react";

/** Centered mobile-first column. Screens own their own vertical layout. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-app flex-col bg-white px-5 pb-[calc(6rem_+_env(safe-area-inset-bottom))] pt-safe-top">
      {children}
    </main>
  );
}
