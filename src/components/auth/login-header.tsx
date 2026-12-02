import { WalletCards } from "lucide-react";
import { APP_NAME } from "@/config/app";

export function LoginHeader() {
  return (
    <header className="mb-7 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-[1.25rem] bg-brand text-white shadow-[0_10px_24px_-8px_rgba(37,99,255,0.6)]">
        <WalletCards className="size-7" strokeWidth={2} aria-hidden="true" />
      </div>
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight text-ink">
        {APP_NAME}
      </h1>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Welcome back. Ready for a clearer picture?
      </p>
    </header>
  );
}
