
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { toMinorUnits } from "@/lib/debts/debt-format";

type DebtDirection = "borrowed" | "lent";
type Currency = "USD" | "KHR";

export function DebtForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [personName, setPersonName] = useState("");
  const [direction, setDirection] = useState<DebtDirection>("borrowed");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");

  const isBorrowed = direction === "borrowed";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = personName.trim();
    const numericAmount = Number(amount);

    if (!trimmedName) {
      setError("Please enter the person's name.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (currency === "KHR" && !Number.isInteger(numericAmount)) {
      setError("KHR amounts must be whole numbers.");
      return;
    }

    let amountMinor: number;

    try {
      amountMinor = toMinorUnits(amount, currency);

      if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
        throw new Error("Invalid amount.");
      }
    } catch {
      setError("Please enter a valid debt amount.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/debts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personName: trimmedName,
          direction,
          amountMinor,
          currency,
          dueDate: dueDate || null,
          note: note.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message =
          typeof result.error === "string"
            ? result.error
            : result.error?.message || "Could not save debt.";

        throw new Error(message);
      }

      if (!result.data?.id) {
        throw new Error("Debt was saved, but its ID was not returned.");
      }

      router.push(`/debts/${result.data.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-2xl bg-white px-4 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:ring-2 focus:ring-brand/20";

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="space-y-3">
        <FieldLabel>What kind of debt is this?</FieldLabel>

        <div className="grid grid-cols-2 gap-3">
          <DirectionOption
            active={isBorrowed}
            title="I borrowed"
            description="I need to pay back"
            kind="borrowed"
            onClick={() => setDirection("borrowed")}
          />

          <DirectionOption
            active={!isBorrowed}
            title="I lent"
            description="They need to pay me"
            kind="lent"
            onClick={() => setDirection("lent")}
          />
        </div>
      </section>

      <section className="space-y-3">
        <FieldLabel>How much money?</FieldLabel>

        <div className="rounded-2xl bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="debt-amount"
              className="text-xs text-ink-soft"
            >
              Original debt amount
            </label>

            <select
              value={currency}
              onChange={(event) => {
                setCurrency(event.target.value as Currency);
                setAmount("");
              }}
              aria-label="Currency"
              className="min-h-9 rounded-chip bg-surface px-3 text-xs font-semibold text-ink outline-none"
            >
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
            </select>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-2xl font-semibold text-ink-faint">
              {currency === "USD" ? "$" : "៛"}
            </span>

            <input
              id="debt-amount"
              required
              type="number"
              inputMode="decimal"
              min={currency === "USD" ? "0.01" : "1"}
              step={currency === "USD" ? "0.01" : "1"}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              className="min-w-0 w-full bg-transparent text-3xl font-bold text-ink outline-none placeholder:text-ink-faint"
            />
          </div>

          <p className="mt-3 text-xs text-ink-soft">
            {currency === "USD"
              ? "Enter an amount in US dollars."
              : "Enter an amount in whole Cambodian riel."}
          </p>
        </div>
      </section>

      <section className="space-y-2">
        <FieldLabel>Who is involved?</FieldLabel>

        <input
          required
          maxLength={120}
          autoComplete="name"
          value={personName}
          onChange={(event) => setPersonName(event.target.value)}
          className={inputClass}
          placeholder="Enter person's name"
        />
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>Due date</FieldLabel>
          <span className="text-[11px] text-ink-faint">Optional</span>
        </div>

        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          className={inputClass}
        />
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>Additional note</FieldLabel>
          <span className="text-[11px] text-ink-faint">Optional</span>
        </div>

        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
          rows={3}
          className={`${inputClass} resize-none py-3`}
          placeholder="Add any details about this debt..."
        />

        <p className="text-right text-[11px] text-ink-faint">
          {note.length}/1000
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-pastel-rose px-4 py-3 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <div className="space-y-3 border-t border-line pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-chip bg-ink px-4 text-sm font-semibold text-white transition-transform active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving debt...
            </>
          ) : (
            "Save debt"
          )}
        </button>

        <p className="text-center text-[11px] text-ink-faint">
          You can record repayments after creating this debt.
        </p>
      </div>
    </form>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {children}
    </label>
  );
}

function DirectionOption({
  active,
  title,
  description,
  kind,
  onClick,
}: {
  active: boolean;
  title: string;
  description: string;
  kind: "borrowed" | "lent";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-24 items-start gap-3 rounded-2xl p-3 text-left transition-transform active:scale-[0.98] ${
        active
          ? kind === "borrowed"
            ? "bg-pastel-rose ring-2 ring-brand/10"
            : "bg-pastel-mint ring-2 ring-brand/10"
          : "bg-white"
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
          active ? "bg-white/70 text-ink" : "bg-surface text-ink-soft"
        }`}
      >
        {kind === "borrowed" ? (
          <ArrowUpRight className="size-4" />
        ) : (
          <ArrowDownLeft className="size-4" />
        )}
      </span>

      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">
          {title}
        </span>
        <span className="mt-1 block text-xs leading-5 text-ink-soft">
          {description}
        </span>
      </span>
    </button>
  );
}
