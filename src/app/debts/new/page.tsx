
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DebtForm } from "@/components/debts/debt-form";

export default function NewDebtPage() {
  return (
    <div className="flex flex-col gap-4 pt-4 pb-6">
      <header className="flex items-center gap-2.5">
        <Link
          href="/debts"
          aria-label="Back to debts"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-ink">Add debt</h1>
          <p className="text-xs text-ink-soft">Record a balance</p>
        </div>
      </header>

      <section className="rounded-card bg-surface p-4">
        <DebtForm />
      </section>
    </div>
  );
}
