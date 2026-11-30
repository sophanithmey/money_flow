"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/config/navigation";
import { cn } from "@/lib/cn";

export function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    /* iOS-style frosted glass bar sitting above the home indicator */
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 bottom-0 z-30",
        "border-t border-black/[0.08]",
        // frosted glass — matches iOS Control Centre / tab bar appearance
        "bg-white/80 backdrop-blur-2xl backdrop-saturate-150",
        // push content above iOS home indicator
        "pb-safe-bottom",
      )}
    >
      <ul className="mx-auto flex max-w-app items-stretch justify-around px-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          if (!item.ready) {
            return (
              <li key={item.href} className="flex flex-1">
                <span
                  aria-disabled="true"
                  className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 opacity-30 select-none"
                >
                  <Icon className="size-6 stroke-[1.6]" />
                  <span className="text-[10px] font-medium tracking-tight">
                    {item.label}
                  </span>
                </span>
              </li>
            );
          }

          return (
            <li key={item.href} className="flex flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2",
                  "transition-transform duration-100 active:scale-90",
                  active ? "text-brand" : "text-ink-soft",
                )}
              >
                {/* iOS-style filled pill behind active tab */}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1.5 inset-y-1 rounded-2xl bg-brand/[0.08]"
                  />
                )}

                <Icon
                  className={cn(
                    "relative size-6",
                    active ? "stroke-[2.2]" : "stroke-[1.6]",
                  )}
                />
                <span
                  className={cn(
                    "relative text-[10px] tracking-tight transition-all",
                    active ? "font-semibold text-brand" : "font-medium text-ink-soft",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
