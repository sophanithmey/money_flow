"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import {
  useConfirmSubscriptionPayment,
  useSubscriptions,
  useUpdateSubscription,
} from "@/hooks/use-subscriptions";
import { cn } from "@/lib/cn";
import type { Subscription } from "@/types/subscription";
import { SubscriptionSummary } from "./subscription-summary";
import { SubscriptionList } from "./subscription-list";
import { SubscriptionFormModal } from "./subscription-form-modal";

type FilterTab = "upcoming" | "active" | "inactive" | "archived";

const TABS: { key: FilterTab; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Paused / Off" },
  { key: "archived", label: "Archived" },
];

export function SubscriptionsScreen() {
  const { data, isLoading, error } = useSubscriptions();
  const updateSub = useUpdateSubscription();
  const confirmPayment = useConfirmSubscriptionPayment();

  const [tab, setTab] = useState<FilterTab>("upcoming");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const wallets = data?.wallets ?? [];
  const costSummary = data?.costSummary ?? [
    {
      currency: "USD" as const,
      monthlyEquivalentMinor: 0,
      yearlyEquivalentMinor: 0,
      activeCount: 0,
    },
  ];

  const filteredItems = useMemo(() => {
    switch (tab) {
      case "upcoming":
        return items
          .filter((s) => !s.isArchived && s.status === "active")
          .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate));
      case "active":
        return items.filter((s) => !s.isArchived && s.status === "active");
      case "inactive":
        return items.filter((s) => !s.isArchived && s.status !== "active");
      case "archived":
        return items.filter((s) => s.isArchived);
    }
  }, [items, tab]);

  async function handleConfirmPayment(sub: Subscription) {
    setFeedback(null);
    setConfirmingId(sub.id);
    try {
      await confirmPayment.mutateAsync({ id: sub.id });
      setFeedback(`Recorded expense for ${sub.name} and advanced next date.`);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Could not confirm payment",
      );
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleToggleArchive(sub: Subscription) {
    setFeedback(null);
    await updateSub.mutateAsync({
      id: sub.id,
      input: { isArchived: !sub.isArchived },
    });
  }

  return (
    <div className="flex flex-col gap-4 pt-4 pb-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/insights"
            aria-label="Back to Insights"
            className="flex size-9 items-center justify-center rounded-full bg-surface text-ink"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-ink">Subscriptions</h1>
            <p className="text-xs text-ink-soft">
              Commitments synced with Safe-to-Spend
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1 rounded-chip bg-ink px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="size-3.5" />
          Add
        </button>
      </header>

      <SubscriptionSummary summaries={costSummary} />

      {feedback && (
        <p className="rounded-2xl bg-pastel-sky px-3.5 py-2.5 text-xs font-medium text-ink">
          {feedback}
        </p>
      )}

      <div role="tablist" className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "shrink-0 rounded-chip px-3.5 py-1.5 text-xs font-semibold transition-colors",
              tab === t.key ? "bg-ink text-white" : "bg-surface text-ink-soft",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2.5">
          <div className="h-24 animate-pulse rounded-card bg-surface" />
          <div className="h-24 animate-pulse rounded-card bg-surface" />
        </div>
      ) : error ? (
        <div className="rounded-card bg-pastel-rose p-4 text-center text-xs text-red-700">
          {error instanceof Error ? error.message : "Failed to load subscriptions"}
        </div>
      ) : (
        <SubscriptionList
          items={filteredItems}
          wallets={wallets}
          confirmingId={confirmingId}
          onConfirmPayment={handleConfirmPayment}
          onEdit={(sub) => {
            setEditing(sub);
            setModalOpen(true);
          }}
          onToggleArchive={handleToggleArchive}
        />
      )}

      {modalOpen && (
        <SubscriptionFormModal
          initial={editing}
          wallets={wallets}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
