"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/** Centered mobile-first column. Screens own their own vertical layout. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login";

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-app flex-col bg-white px-5 pt-safe-top",
        isAuthPage
          ? "pb-safe-bottom"
          : "pb-[calc(6rem_+_env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </main>
  );
}
