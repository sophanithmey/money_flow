import type { ReactNode } from "react";
import { QueryProvider } from "./query-provider";
import { PwaRegister } from "./pwa-register";
import { OfflineIndicator } from "@/components/layout/offline-indicator";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <OfflineIndicator />
      {children}
      <PwaRegister />
    </QueryProvider>
  );
}
