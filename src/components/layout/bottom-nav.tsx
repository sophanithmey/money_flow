"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/login") return null;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/90 pb-safe-bottom backdrop-blur"
    >
      <ul className="mx-auto flex max-w-app items-center justify-around px-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const base = "flex h-16 min-w-16 items-center justify-center px-3 text-sm";
          return (
            <li key={item.href}>
              {item.ready ? (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(base, active ? "font-semibold text-ink" : "text-ink-soft")}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-disabled className={cn(base, "text-ink-faint")}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
