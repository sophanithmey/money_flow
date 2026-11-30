
import Link from "next/link";
import { DebtForm } from "@/components/debts/debt-form";

export default function NewDebtPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-5 pb-12 sm:px-6 sm:py-8">
      {/* Navigation */}
      <Link
        href="/debts"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
      >
        <span aria-hidden="true">←</span>
        Back to debts
      </Link>

      {/* Page heading */}
      <header className="mt-6 space-y-2 sm:mt-8">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
          Add new debt
        </h1>

        <p className="max-w-md text-sm leading-6 text-gray-500">
          Record money you&apos;ve borrowed or lent. Keep every balance and
          repayment organized in one place.
        </p>
      </header>

      {/* Form container */}
      <section className="mt-7 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:mt-8 sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-gray-950">
            Debt information
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Enter the details below to create a debt record.
          </p>
        </div>

        <DebtForm />
      </section>

      <p className="mt-5 text-center text-xs leading-5 text-gray-400">
        Your debt records are private to your account.
      </p>
    </main>
  );
}
